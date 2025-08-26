import zod from "zod";

export default zod.object({
  fullname: zod.string(),
  email: zod.email(),
  password: zod.string().min(6).max(20),
  confirmPassword: zod.string()
}).refine(data => data.password === data.confirmPassword,
  { message: "Passwords do not match", path: ["confirmPassword"] }).required();

