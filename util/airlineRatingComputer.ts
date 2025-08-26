import pgClient from "../config/db.ts";


const result = await pgClient.query(
  "SELECT airline_id, SUM(rating) as sum, COUNT(*) as cnt FROM flight_review GROUP BY airline_id"
);

const ratingsStore = result.rows.reduce((prev, curr) => {
  const airlineId = curr["airline_id"];
  const sum = Number.parseInt(curr["sum"]);
  const cnt = Number.parseInt(curr["cnt"]);
  prev[airlineId] = { sum, cnt };
  return prev;
}, {});
console.log(ratingsStore);

export function computeRatingForIds(idList: number[]) {
  const result = idList.reduce((prev, curr) => {
    const newRating = ratingsStore[curr] ? ratingsStore[curr].cnt === 0 ? 0 : ratingsStore[curr].sum / ratingsStore[curr].cnt : null;
    prev[curr] = newRating;
    return prev;
  }, {});
  return result;
}

export function addReview(data: { airlineId: number, rating: number }) {
  ratingsStore[data.airlineId].sum += data.rating;
  ratingsStore[data.airlineId].cnt++;
}
export function removeReview(data: { airlineId: number, rating: number }) {
  ratingsStore[data.airlineId].sum -= data.rating;
  ratingsStore[data.airlineId].cnt--;
}
export function updateReview(data: { airlineId: number, delta: number }) {
  ratingsStore[data.airlineId].sum += data.delta;
}


