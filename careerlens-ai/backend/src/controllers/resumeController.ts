import { Response, NextFunction } from "express";
import { prisma } from "../config/database";
import { cloudinary } from "../config/cloudinary";
import { createError } from "../middleware/errorHandler";
import type { AuthRequest } from "../types";

export async function uploadResume(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.file) return next(createError("No PDF file provided", 400));
    
    // Create a local URL pointing to the file we just saved to /uploads
    const fileUrl = `${process.env.BACKEND_URL || "http://localhost:4000"}/uploads/${req.file.filename}`;
    
    const resume = await prisma.resume.create({
      data: { user_id: req.user!.id, file_url: fileUrl, label: req.body.label || "My Resume" },
    });
    
    res.status(201).json({ data: resume });
  } catch (err) { next(err); }
}

export async function listResumes(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const resumes = await prisma.resume.findMany({ where: { user_id: req.user!.id }, orderBy: { created_at: "desc" } });
    res.json({ data: resumes });
  } catch (err) { next(err); }
}

export async function getResume(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const resume = await prisma.resume.findFirst({ where: { id: req.params.id, user_id: req.user!.id } });
    if (!resume) return next(createError("Resume not found", 404));
    res.json({ data: resume });
  } catch (err) { next(err); }
}

export async function deleteResume(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const resume = await prisma.resume.findFirst({ where: { id: req.params.id, user_id: req.user!.id } });
    if (!resume) return next(createError("Resume not found", 404));
    await prisma.resume.delete({ where: { id: req.params.id } });
    res.json({ message: "Resume deleted" });
  } catch (err) { next(err); }
}
