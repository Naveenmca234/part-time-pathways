import { z } from "zod";

export const jobSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(5),
  category: z.string().min(2),
  location: z.string().min(2),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  date: z.string().min(4),
  startTime: z.string().min(2),
  endTime: z.string().min(2),
  amount: z.number().min(1),
  requiredWorkers: z.number().min(1)
});
