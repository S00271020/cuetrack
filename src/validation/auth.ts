import { z } from "zod";

// Define a Zod schema for validating account input data
export const registerZSchema = z.strictObject({
  body: z.object({
    email: z.string().email().toLowerCase().trim().max(100),
    name: z.string().trim().min(1).max(100),
    password: z.string().min(6).max(64),
  }),
});

export const loginZSchema = z.strictObject({
  body: z.object({
    email: z.string().email().toLowerCase().trim().max(100),
    password: z.string().min(1).max(64),
  }),
});
