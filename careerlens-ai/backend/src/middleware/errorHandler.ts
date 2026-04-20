import { Request, Response, NextFunction } from "express";
export interface AppError extends Error { statusCode?: number; code?: string; }
export function errorHandler(err: AppError, _req: Request, res: Response, _next: NextFunction): void {
  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 ? "Internal server error" : err.message;
  if (process.env.NODE_ENV === "development") console.error("[Error]", err);
  res.status(statusCode).json({ error: message, code: err.code });
}
export function createError(message: string, statusCode: number, code?: string): AppError {
  const err: AppError = new Error(message);
  err.statusCode = statusCode; err.code = code; return err;
}
