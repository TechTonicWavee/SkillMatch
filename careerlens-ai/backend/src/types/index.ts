import { Request } from "express";
export interface AuthRequest extends Request { user?: { id: string; email: string; plan: string }; }
export type Plan = "free" | "pro" | "enterprise";
export type AnalysisStatus = "pending" | "processing" | "complete" | "failed";
export interface AnalysisJobPayload { analysisId: string; resumeId: string; fileUrl: string; jobRole: string; targetCompany?: string; userId: string; }
