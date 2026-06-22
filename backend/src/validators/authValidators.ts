import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["WORKER", "WORK_GIVER"])
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});
