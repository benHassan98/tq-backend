import zod from "zod";

export default zod.object({
  id: zod.string().transform(data => Number.parseInt(data)),
  name: zod.string().nonempty(),
  hq: zod.string().nonempty()
}).required();
