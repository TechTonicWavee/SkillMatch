import { Response, NextFunction } from "express";
import { z } from "zod";
import { Queue } from "bullmq";
import { prisma } from "../config/database";
import { redis } from "../config/redis";
import { createError } from "../middleware/errorHandler";
import type { AuthRequest, AnalysisJobPayload } from "../types";

const analysisQueue = new Queue<AnalysisJobPayload>("resume-analysis", { connection: redis });

const startSchema = z.object({ resumeId: z.string().uuid(), jobRole: z.string().min(1), targetCompany: z.string().optional() });

export async function startAnalysis(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const body = startSchema.parse(req.body);
    const resume = await prisma.resume.findFirst({ where: { id: body.resumeId, user_id: req.user!.id } });
    if (!resume) return next(createError("Resume not found", 404));

    // Check plan limits
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (user?.plan === "free" && (user.analyses_used_this_month || 0) >= 3)
      return next(createError("Free plan limit reached. Upgrade to Pro for unlimited analyses.", 403, "PLAN_LIMIT"));

    const analysis = await prisma.analysis.create({
      data: { resume_id: body.resumeId, job_role: body.jobRole, target_company: body.targetCompany, status: "pending" },
    });

    await analysisQueue.add("analyse", { analysisId: analysis.id, resumeId: resume.id, fileUrl: resume.file_url, jobRole: body.jobRole, targetCompany: body.targetCompany, userId: req.user!.id });
    await prisma.user.update({ where: { id: req.user!.id }, data: { analyses_used_this_month: { increment: 1 } } });

    res.status(202).json({ data: { analysisId: analysis.id, status: "pending" } });
  } catch (err) { next(err); }
}

export async function getAnalysis(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const analysis = await prisma.analysis.findFirst({
      where: { id: req.params.id },
      include: { resume: { select: { user_id: true } } },
    });
    if (!analysis || analysis.resume.user_id !== req.user!.id) return next(createError("Analysis not found", 404));
    res.json({ data: analysis });
  } catch (err) { next(err); }
}

export async function rewriteBullet(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { text, style } = z.object({ text: z.string().min(5), style: z.enum(["conservative", "aggressive", "startup"]) }).parse(req.body);
    // Forward to AI service
    const axios = (await import("axios")).default;
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/api/rewrite`, { text, style });
    res.json({ data: response.data });
  } catch (err) { next(err); }
}

export async function generateCoverLetter(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const analysis = await prisma.analysis.findFirst({ where: { id: req.params.id }, include: { resume: true } });
    if (!analysis) return next(createError("Analysis not found", 404));
    const axios = (await import("axios")).default;
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/api/cover-letter`, { analysisId: analysis.id, jobRole: analysis.job_role, targetCompany: analysis.target_company });
    res.json({ data: response.data });
  } catch (err) { next(err); }
}

export async function getRecentAnalyses(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const analyses = await prisma.analysis.findMany({
      where: { resume: { user_id: req.user!.id } },
      orderBy: { created_at: "desc" },
      take: 12,
      include: { resume: { select: { label: true } } },
    });
    res.json({ data: analyses });
  } catch (err) { next(err); }
}

