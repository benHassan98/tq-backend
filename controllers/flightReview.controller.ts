import express from "express";
import { authenticateToken } from "../util/utils.ts";
import CreateFlightReviewDto from "../dto/createFlightReview.dto.ts";
import UpdateFlightReviewDto from "../dto/updateFlightReview.dto.ts";
import pgClient from "../config/db.ts";
import multer from "multer";
import { addReview, removeReview, updateReview } from "../util/airlineRatingComputer.ts";

const upload = multer();
export const create = [
  authenticateToken,
  upload.single("receipt_image"),
  async function create(req: express.Request, res: express.Response) {
    const flightReview = CreateFlightReviewDto.safeParse(req.body);
    if (!flightReview.success) {
      return res.sendStatus(400);
    }
    const result = await pgClient.query("INSERT INTO flight_review VALUES(DEFAULT, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id",
      [flightReview.data.airlineId, flightReview.data.accountEmail, flightReview.data.rating,
      flightReview.data.ratings, flightReview.data.review, flightReview.data.from, flightReview.data.to, req.file ? true : false, flightReview.data.flightDate, new Date(), null]);
    const id = result.rows[0]["id"];
    if (req.file) {
      await pgClient.query("INSERT INTO reviews_images VALUES ($1, $2)", [Number(id).toString(), req.file.buffer]);
    }
    const data = {
      airlineId: flightReview.data.airlineId,
      rating: flightReview.data.rating
    }
    addReview(data);
    return res.status(200).json({ id });

  }
];
export const updateById = [
  authenticateToken,
  async function updateById(req: express.Request, res: express.Response) {
    const flightReview = UpdateFlightReviewDto.safeParse(req.body);
    if (!flightReview.success) {
      return res.sendStatus(400);
    }
    const result = await pgClient.query("SELECT airline_id, account_email, rating from flight_review WHERE id = $1", [flightReview.data.id]);
    const oldRating = result.rows[0].rating;
    const airlineId = result.rows[0]["airline_id"];
    const accountEmail = result.rows[0]["account_email"];
    const reqAccountEmail = req["account"].email;
    if (accountEmail !== reqAccountEmail) {
      return res.sendStatus(403);
    }

    await pgClient.query("UPDATE flight_review SET rating = $1, ratings = $2, review = $3, from_location = $4, to_location = $5 updated_date = $6 WHERE id = $7",
      [flightReview.data.rating, flightReview.data.ratings, flightReview.data.review, flightReview.data.from,
      flightReview.data.to, new Date(), flightReview.data.id]);

    const data = {
      airlineId,
      delta: flightReview.data.rating - oldRating
    }
    updateReview(data);

    return res.sendStatus(200);
  }
];
export const deleteById = [
  authenticateToken,
  async function deleteById(req: express.Request, res: express.Response) {
    const { id } = req.body;
    const result = await pgClient.query("SELECT airline_id, account_email, rating FROM flight_review WHERE id = $1", [id]);
    const airlineId = result.rows[0]["airline_id"];
    const accountEmail = result.rows[0]["account_email"];
    const rating = result.rows[0]["rating"];
    const reqAccountEmail = req["account"].email;
    if (accountEmail !== reqAccountEmail) {
      return res.sendStatus(403);
    }

    const data = {
      airlineId,
      rating
    };
    removeReview(data);
    await pgClient.query("DELETE FROM flight_review WHERE id = $1", [id]);

    return res.sendStatus(200);
  }
];
export async function findByAirlineId(req: express.Request, res: express.Response) {
  const { airlineId } = req.params;
  const result = await pgClient.query(
    "SELECT flight_review.id, account_email as accountEmail, fullname, rating, ratings, review, from_location as from, to_location as to, is_verified as isVerified, flight_review.created_date as createdDate, flight_date as flightDate FROM flight_review INNER JOIN account ON account.email = flight_review.account_email WHERE airline_id = $1 ORDER BY flight_review.flight_date DESC",
    [airlineId]);

  res.status(200).json({ data: result.rows });
}
