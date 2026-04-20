import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const registerSchema = loginSchema.extend({
  name: z.string().min(2, "Name must be at least 2 characters"),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const analyseSchema = z.object({
  resumeId: z.string().uuid("Invalid resume ID"),
  jobRole: z.string().min(1, "Please select a job role"),
  targetCompany: z.string().optional(),
});

export const bulletRewriteSchema = z.object({
  text: z.string().min(10, "Bullet point is too short").max(500),
  style: z.enum(["conservative", "aggressive", "startup"]),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type AnalyseInput = z.infer<typeof analyseSchema>;
export type BulletRewriteInput = z.infer<typeof bulletRewriteSchema>;
