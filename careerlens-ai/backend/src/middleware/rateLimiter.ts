import rateLimit from "express-rate-limit";
export const rateLimiter = rateLimit({ windowMs: 60 * 1000, max: 60, message: { error: "Too many requests." }, standardHeaders: true, legacyHeaders: false });
export const analysisRateLimiter = rateLimit({ windowMs: 60 * 1000, max: 10, message: { error: "Analysis rate limit exceeded." } });
