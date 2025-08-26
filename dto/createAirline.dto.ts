import zod from "zod";

export default zod.object({
  name: zod.string().nonempty(),
  hq: zod.string().nonempty()
}).required();

