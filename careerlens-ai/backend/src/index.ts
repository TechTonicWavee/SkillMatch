import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import { authRouter } from "./routes/auth";
import { resumeRouter } from "./routes/resume";
import { analyseRouter } from "./routes/analyse";
import { marketRouter } from "./routes/market";
import { userRouter } from "./routes/user";
import { errorHandler } from "./middleware/errorHandler";
import { rateLimiter } from "./middleware/rateLimiter";

// Start the BullMQ worker (side-effect import)
import "./workers/analysisWorker";

const app = express();
const PORT = process.env.PORT || 4000;

// Security & parsing middleware
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000", credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(morgan("dev"));

// Static files (for resumes)
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));


// Global rate limiter
app.use(rateLimiter);

// Routes
app.use("/api/auth", authRouter);
app.use("/api/resume", resumeRouter);
app.use("/api/analyse", analyseRouter);
app.use("/api/market", marketRouter);
app.use("/api/user", userRouter);

// Health check
app.get("/health", (_, res) => res.json({ status: "ok", timestamp: new Date().toISOString() }));

// Error handler (must be last)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`CareerLens backend running on http://localhost:${PORT}`);
});

export default app;
