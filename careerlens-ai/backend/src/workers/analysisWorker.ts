import { Worker } from "bullmq";
import axios from "axios";
import { redis } from "../config/redis";
import { prisma } from "../config/database";
import type { AnalysisJobPayload } from "../types";

export const analysisWorker = new Worker<AnalysisJobPayload>(
  "resume-analysis",
  async (job) => {
    const { analysisId, fileUrl, jobRole, targetCompany, userId } = job.data;
    console.log(`[Worker] Processing analysis ${analysisId} for role: ${jobRole}`);

    await prisma.analysis.update({ where: { id: analysisId }, data: { status: "processing" } });

    try {
      // Call Python AI service
      const response = await axios.post(`${process.env.AI_SERVICE_URL}/api/analyse`, {
        analysisId, fileUrl, jobRole, targetCompany, userId,
      }, { timeout: 120000 }); // 2 min timeout for Gemini

      const result = response.data;

      await prisma.analysis.update({
        where: { id: analysisId },
        data: {
          ats_score: result.ats_score,
          hm_score: result.hm_score,
          personality_fingerprint: result.personality_fingerprint,
          missing_skills: result.missing_skills,
          suggestions: result.suggestions,
          red_flags: result.red_flags,
          salary_range_before: result.salary_range_before,
          salary_range_after: result.salary_range_after,
          roadmap: result.roadmap,
          status: "complete",
        },
      });

      console.log(`[Worker] Analysis ${analysisId} complete. ATS Score: ${result.ats_score}`);
    } catch (error) {
      console.error(`[Worker] Analysis ${analysisId} failed:`, error);
      await prisma.analysis.update({ where: { id: analysisId }, data: { status: "failed" } });
      throw error;
    }
  },
  {
    connection: redis,
    concurrency: 3, // Process 3 analyses in parallel max
  }
);

analysisWorker.on("failed", async (job, err) => {
  console.error(`[Worker] Job ${job?.id} failed:`, err.message);
  if (job?.data.analysisId) {
    await prisma.analysis.update({ where: { id: job.data.analysisId }, data: { status: "failed" } });
  }
});

analysisWorker.on("completed", (job) => {
  console.log(`[Worker] Job ${job.id} completed successfully`);
});
