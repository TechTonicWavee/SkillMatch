import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { requireAuth } from "../middleware/auth";
import { uploadResume, getResume, listResumes, deleteResume } from "../controllers/resumeController";

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "../../uploads");
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `resume-${Date.now()}-${Math.round(Math.random() * 1e9)}.pdf`);
  }
});

const upload = multer({ 
  storage, 
  limits: { fileSize: 5 * 1024 * 1024 }, 
  fileFilter: (_, file, cb) => { cb(null, file.mimetype === "application/pdf"); } 
});

export const resumeRouter = Router();
resumeRouter.use(requireAuth);
resumeRouter.post("/upload", upload.single("resume"), uploadResume);
resumeRouter.get("/", listResumes);
resumeRouter.get("/:id", getResume);
resumeRouter.delete("/:id", deleteResume);
