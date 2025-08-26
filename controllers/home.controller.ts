import express from "express";
import pgClient from "../config/db.ts";
import redisClient from "../config/redis.ts";
import { compareSync, hashSync } from "bcrypt";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/configStore.ts";
import createAccountDto from "../dto/createAccount.dto.ts";
import { authenticateToken } from "../util/utils.ts";
import { text } from "node:stream/consumers";


export async function signup(req: express.Request, res: express.Response) {
  const account = createAccountDto.safeParse(req.body);
  if (!account.success) {
    return res.status(400).json({ error: account.data });
  }
  const hashedPassword = hashSync(account.data.password, 10);
  await pgClient.query("INSERT INTO account VALUES(DEFAULT, $1, $2, $3, $4, $5)",
    ["ROLE_USER", account.data.fullname, account.data.email, hashedPassword, new Date()]);

  return res.sendStatus(200);
}

export async function signin(req: express.Request, res: express.Response) {
  const { email, password } = req.body;
  const result = await pgClient.query("SELECT fullname, role, password FROM account WHERE email = $1", [email]);
  if (result.rowCount === 0) {
    return res.sendStatus(401);
  }
  const { fullname, role } = result.rows[0];
  if (!compareSync(password, result.rows[0]["password"])) {
    return res.sendStatus(401);
  }
  const accessToken = jwt.sign({ email, fullname, role }, JWT_SECRET, {
    expiresIn: "30m",
  });
  const refreshToken = jwt.sign({
    email,
    fullname,
    role
  }, JWT_SECRET, {
    expiresIn: "20d"
  });
  const twentyDaysInSecs = 20 * 24 * 60 * 60;

  await redisClient.set(email + ":accessToken", accessToken, {
    expiration: { type: "EX", value: 30 * 60 }
  });
  await redisClient.set(email + ":refreshToken", refreshToken, {
    expiration: { type: "EX", value: twentyDaysInSecs }
  });
  res.cookie("refreshToken", refreshToken, {
    maxAge: twentyDaysInSecs * 1000,
    httpOnly: true
  });

  return res.status(200).json({
    accessToken,
    email,
    fullname,
    role
  });
}

export const signout = [
  authenticateToken,
  async function signout(req: express.Request, res: express.Response) {
    const { email } = req["account"];

    await redisClient.del([email + ":accessToken", email + ":refreshToken"]);

    res.clearCookie("refreshToken");
    return res.sendStatus(200);
  }

];
export async function refreshToken(req: express.Request, res: express.Response) {
  const { email } = req.body;
  if (!email) {
    return res.sendStatus(401);
  }
  const refreshToken = req.cookies["refreshToken"];
  if (!await redisClient.get(email + ":refreshToken")) {
    return res.sendStatus(401);
  }
  try {
    const payload = jwt.verify(refreshToken, JWT_SECRET);
    const { fullname, email, role } = payload as any;
    const accessToken = jwt.sign({
      fullname,
      email,
      role
    }, JWT_SECRET, {
      expiresIn: "30m",
    });
    await redisClient.set(email + ":accessToken", accessToken, {
      expiration: { type: "EX", value: 30 * 60 }
    });
    return res.status(200).json({
      accessToken
    });
  } catch (err) {
    res.clearCookie("refreshToken");
    return res.sendStatus(401);
  }
}
