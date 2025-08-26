import { readFileSync } from "fs";
import { faker } from "@faker-js/faker";
import pgClient from "../config/db.ts";
import * as bcrypt from "bcrypt";
import Account from "../types/account.type.ts";
import Airline from "../types/airline.type.ts";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


export async function seed() {
  const accountlist: Account[] = [];
  const airlinelist: Airline[] = [];

  await pgClient.query("INSERT INTO account VALUES(DEFAULT, $1, $2, $3, $4, $5)",
    ["ROLE_ADMIN", "admin", "admin@gmail.com", bcrypt.hashSync("password", 10), new Date()]);
  await pgClient.query("INSERT INTO account VALUES(DEFAULT, $1, $2, $3, $4, $5)",
    ["ROLE_USER", "example", "example@gmail.com", bcrypt.hashSync("password", 10), new Date()]);
  for (let i = 0; i < 5; i++) {
    const fullname = faker.person.fullName();
    const email = faker.internet.email();
    const password = bcrypt.hashSync("password", 10);
    const createdAt = faker.date.anytime();
    const result = await pgClient.query("INSERT INTO account VALUES(DEFAULT, $1, $2, $3, $4, $5) RETURNING id",
      ["ROLE_USER", fullname, email, password, createdAt]);
    const id = result.rows[0].id;
    accountlist.push({
      id,
      fullname,
      email,
      password
    });
  }

  const defaultImageBuffer = readFileSync(path.join(__dirname, "default.jpg"));
  await pgClient.query("INSERT INTO airlines_images VALUES($1, $2)", ["default", defaultImageBuffer])

  for (let i = 0; i < 5; i++) {
    const name = faker.airline.airline().name;
    const imageId = `${i + 1}`;
    const hq = faker.location.city();
    const imagePath = path.join(__dirname, `image-${i + 1}.jpg`);
    const createdAt = faker.date.anytime();
    const result = await pgClient.query("INSERT INTO airline VALUES(DEFAULT, $1, $2, $3, $4, $5) RETURNING id",
      [name, hq, imageId, createdAt, null]);
    const imageBuffer = readFileSync(imagePath);
    await pgClient.query("INSERT INTO airlines_images VALUES($1, $2)", [imageId, imageBuffer]);
    const id = result.rows[0].id;
    airlinelist.push({
      id,
      imageId,
      name,
      hq
    });
  }


  let cnt = 0;
  for (let airline of airlinelist) {
    for (let account of accountlist) {
      const review = faker.lorem.paragraph();
      const isVerified = Boolean(account.id % 2);
      const createdAt = faker.date.anytime();
      const flightDate = faker.date.anytime();
      const rating = faker.number.int({ min: 0, max: 5 });
      const from = faker.location.city();
      const to = faker.location.city();
      const ratings: number[] = [];
      for (let i = 0; i < 8; i++) {
        const flightReviewRating = faker.number.int({ min: 0, max: 5 });
        ratings.push(flightReviewRating);
      }
      await pgClient.query("INSERT INTO flight_review VALUES(DEFAULT, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)",
        [airline.id, cnt % 2 ? account.email : "example@gmail.com", rating, ratings, review, from, to, isVerified, flightDate, createdAt, null]);
      cnt++;
    }
  }

};
