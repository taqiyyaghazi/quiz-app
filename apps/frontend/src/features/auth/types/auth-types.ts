import * as z from "zod";

export const registerSchema = z.object({
  name: z.string().min(1, "Name is required").max(50, "Name must be max 50 characters"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type RegisterValues = z.infer<typeof registerSchema>;
