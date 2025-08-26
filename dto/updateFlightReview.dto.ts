import * as zod from "zod";

export default zod.object({
  id: zod.string().transform(data => Number.parseInt(data)),
  rating: zod.string().transform(data => Number.parseInt(data)),
  ratings: zod.array(zod.string().transform(data => Number.parseInt(data))),
  from: zod.string(),
  to: zod.string(),
  review: zod.string()
}).required();

