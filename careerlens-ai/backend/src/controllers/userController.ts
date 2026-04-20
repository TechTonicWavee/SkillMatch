import { Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../config/database";
import type { AuthRequest } from "../types";

export async function getProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.id }, select: { id: true, email: true, name: true, plan: true, analyses_used_this_month: true, created_at: true } });
    res.json({ data: user });
  } catch (err) { next(err); }
}

export async function updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const body = z.object({ name: z.string().min(2).optional(), email: z.string().email().optional() }).parse(req.body);
    const user = await prisma.user.update({ where: { id: req.user!.id }, data: body, select: { id: true, email: true, name: true, plan: true } });
    res.json({ data: user });
  } catch (err) { next(err); }
}

export async function getTracker(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const entries = await prisma.jobApplication.findMany({ where: { user_id: req.user!.id }, orderBy: { applied_at: "desc" } });
    res.json({ data: entries });
  } catch (err) { next(err); }
}

export async function addTrackerEntry(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const body = z.object({ company: z.string(), role: z.string(), resumeId: z.string().optional(), notes: z.string().optional() }).parse(req.body);
    const entry = await prisma.jobApplication.create({ data: { user_id: req.user!.id, company: body.company, role: body.role, resume_id: body.resumeId, notes: body.notes } });
    res.status(201).json({ data: entry });
  } catch (err) { next(err); }
}
