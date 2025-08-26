import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import { PORT, MORGAN_FORMAT, ORIGIN } from "./config/configStore.ts";
import * as HomeController from "./controllers/home.controller.ts";
import * as AirlineController from "./controllers/airline.controller.ts";
import * as FlightReviewController from "./controllers/flightReview.controller.ts";
import { seed } from "./seed/seed.ts";

const app = express();

app.use(cors({ origin: ORIGIN, credentials: true }));
app.use(morgan(MORGAN_FORMAT));
app.use(cookieParser());
app.use(bodyParser.json());

app.post("/signin", HomeController.signin);
app.post("/signup", HomeController.signup);
app.post("/signout", HomeController.signout);
app.post("/refresh-token", HomeController.refreshToken);
app.get("/health", (_, res: express.Response) => {
  res.status(200).json({
    health: "UP"
  });

});
app.get("/seed", async (_, res: express.Response) => {
  await seed();
  res.sendStatus(200);
});

app.post("/airline/", AirlineController.create);
app.put("/airline/", AirlineController.updateById);
app.delete("/airline/", AirlineController.deleteById);
app.get("/airline/:id", AirlineController.findById);
app.get("/airline/", AirlineController.findAll);
app.get("/airline/image/:id", AirlineController.getImage);

app.post("/review", FlightReviewController.create);
app.put("/review", FlightReviewController.updateById);
app.delete("/review", FlightReviewController.deleteById);
app.get("/review/:airlineId", FlightReviewController.findByAirlineId);



app.listen(PORT, () => {
  console.log("SERVER RUNNING ON PORT: " + PORT);
});
