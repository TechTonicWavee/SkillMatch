import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../config/database";
import { createError } from "../middleware/errorHandler";

const registerSchema = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(8) });
const loginSchema = z.object({ email: z.string().email(), password: z.string() });

function signTokens(userId: string, email: string, plan: string) {
  const access = jwt.sign({ id: userId, email, plan }, process.env.JWT_SECRET!, { expiresIn: "15m" });
  const refresh = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET!, { expiresIn: "7d" });
  return { access, refresh };
}

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const body = registerSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { email: body.email } });
    if (existing) return next(createError("Email already registered", 409));
    const password_hash = await bcrypt.hash(body.password, 12);
    const user = await prisma.user.create({ data: { email: body.email, name: body.name, password_hash } });
    const tokens = signTokens(user.id, user.email, user.plan);
    res.status(201).json({ data: { user: { id: user.id, email: user.email, name: user.name, plan: user.plan }, ...tokens } });
  } catch (err) { next(err); }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const body = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: body.email } });
    if (!user || !(await bcrypt.compare(body.password, user.password_hash)))
      return next(createError("Invalid email or password", 401));
    const tokens = signTokens(user.id, user.email, user.plan);
    res.json({ data: { user: { id: user.id, email: user.email, name: user.name, plan: user.plan }, ...tokens } });
  } catch (err) { next(err); }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return next(createError("Refresh token required", 400));
    const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as { id: string };
    const user = await prisma.user.findUnique({ where: { id: payload.id } });
    if (!user) return next(createError("User not found", 404));
    const tokens = signTokens(user.id, user.email, user.plan);
    res.json({ data: tokens });
  } catch { next(createError("Invalid refresh token", 401)); }
}

export function logout(_req: Request, res: Response) {
  res.json({ message: "Logged out successfully" });
}
