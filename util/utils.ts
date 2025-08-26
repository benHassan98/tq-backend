import express from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/configStore.ts";
import redisClient from "../config/redis.ts";

export async function authenticateToken(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    return res.sendStatus(401);
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const { email } = payload as any;
    if (!await redisClient.get(email + ":accessToken")) {
      return res.sendStatus(401);
    }
    req["account"] = payload;
  } catch (err) {
    return res.sendStatus(401);
  }
  next();
}

export function isAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const { role } = req["account"];

  if (!(role === "ROLE_ADMIN")) {
    return res.sendStatus(403);
  }
  next();
}
