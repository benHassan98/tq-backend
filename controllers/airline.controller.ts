import express from "express";
import multer from "multer";
import CreateAirlineDto from "../dto/createAirline.dto.ts";
import { v4 } from "uuid";
import { authenticateToken, isAdmin } from "../util/utils.ts";
import pgClient from "../config/db.ts";
import UpdateAirlineDto from "../dto/updateAirline.dto.ts";
import { computeRatingForIds } from "../util/airlineRatingComputer.ts";
import { Readable } from "node:stream";

const upload = multer();
export const create = [
  authenticateToken,
  isAdmin,
  upload.single("image"),
  async function create(req: express.Request, res: express.Response) {
    const airline = CreateAirlineDto.safeParse(req.body);
    if (!airline.success) {
      return res.sendStatus(400);
    }
    const name = airline.data.name;
    const hq = airline.data.hq;
    const createdAt = new Date();
    let imageId = "default";
    if (req.file) {
      imageId = v4();
      await pgClient.query("INSERT INTO airlines_images VALUES ($1, $2)", [imageId, req.file.buffer]);
    }
    const result = await pgClient.query("INSERT INTO airline VALUES(DEFAULT, $1, $2, $3, $4, $5) RETURNING id",
      [name, hq, imageId, createdAt, null]);
    const id = result.rows[0]["id"];
    return res.status(200).json({ id });
  }
];

export const updateById = [
  authenticateToken,
  isAdmin,
  upload.single("image"),
  async function update(req: express.Request, res: express.Response) {
    const airline = UpdateAirlineDto.safeParse(req.body);
    if (!airline.success) {
      return res.sendStatus(400);
    }
    const { id, name, hq } = airline.data;
    const result = await pgClient.query("SELECT image_id FROM airline WHERE id = $1", [id]);
    let imageId = result.rows[0]["image_id"];
    if (req.file) {
      imageId = imageId === "default" ? v4() : imageId;
      await pgClient.query("INSERT INTO airlines_images VALUES($1, $2)", [imageId, req.file.buffer]);
    } else {
      if (imageId !== "default") {
        await pgClient.query("DELETE FROM airlines_images WHERE image_id = $1", [imageId]);
      }
      imageId = "default";
    }

    await pgClient.query("UPDATE airline SET name = $1, hq = $2 image_id = $3, updated_date = $4 WHERE id = $5",
      [name, hq, imageId, new Date(), id]);

    return res.sendStatus(200);
  }
];

export async function findAll(_: express.Request, res: express.Response) {
  const result = await pgClient.query("SELECT id, name, hq, image_id as imageId FROM airline");
  const idList = result.rows.map(val => val.id);
  const ratingsObj = computeRatingForIds(idList);
  const data = result.rows.map(val => {
    return {
      id: val.id,
      name: val.name,
      hq: val.hq,
      rating: ratingsObj[val.id],
      imageId: val.imageId
    };
  });
  return res.status(200).json({ data });
}
export async function findById(req: express.Request, res: express.Response) {
  const id = Number.parseInt(req.params["id"]);
  const result = await pgClient.query("SELECT name, hq, image_id as imageId FROM airline WHERE id = $1", [id]);
  if (result.rowCount === 0) {
    return res.sendStatus(404);
  }
  const ratingsObj = computeRatingForIds([id]);
  return res.status(200).json({
    data: {
      id,
      name: result.rows[0].name,
      hq: result.rows[0].hq,
      rating: ratingsObj[id],
      imageId: result.rows[0]["imageId"]
    }
  })
}
export const deleteById = [
  authenticateToken,
  isAdmin,
  async function deleteById(req: express.Request, res: express.Response) {
    const { id } = req.body;
    await pgClient.query("DELETE FROM airline WHERE id = $1", [id]);
    return res.sendStatus(200);
  }
];

export async function getImage(req: express.Request, res: express.Response) {
  const { id } = req.params;
  const result = await pgClient.query("SELECT image_data from airlines_images WHERE image_id = $1", [id]);
  const imageData = result.rows[0]["image_data"];
  const readableStream = new Readable({
    read() {
      this.push(imageData);
      this.push(null);
    }
  });

  return readableStream.pipe(res);
}

