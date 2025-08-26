import * as zod from "zod";

export default zod.object({
  airlineId: zod.string().transform(data => Number.parseInt(data)),
  accountEmail: zod.string(),
  rating: zod.string().transform(data => Number.parseInt(data)),
  ratings: zod.array(zod.string().transform(data => Number.parseInt(data))),
  from: zod.string(),
  to: zod.string(),
  review: zod.string(),
  flightDate: zod.string().transform(data => new Date(data))
}).required();
