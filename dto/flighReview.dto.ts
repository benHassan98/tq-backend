import zod from "zod";

export const FlighReview = zod.object({
  accountId: zod.number(),
  airlineId: zod.number(),
  rating: zod.number(),
  from: zod.string(),
  to: zod.string(),
  review: zod.string(),
  isVerified: zod.boolean()
}).required();
