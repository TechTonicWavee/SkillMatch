import { Request, Response, NextFunction } from "express";
import axios from "axios";
import { redis } from "../config/redis";

const CACHE_TTL = 6 * 60 * 60; // 6 hours

export async function getTrendingSkills(req: Request, res: Response, next: NextFunction) {
  try {
    const role = req.query.role as string || "Software Engineer";
    const cacheKey = `market:skills:${role}`;
    const cached = await redis.get(cacheKey);
    if (cached) return res.json({ data: JSON.parse(cached), cached: true });

    // Call AI service for skill analysis
    try {
      const aiResponse = await axios.get(
        `${process.env.AI_SERVICE_URL}/api/market/skills`,
        { params: { role }, timeout: 30000 }
      );
      const skills = aiResponse.data.skills || aiResponse.data;
      if (skills && Array.isArray(skills)) {
        await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(skills));
        return res.json({ data: skills });
      }
    } catch {
      // AI service unavailable — use synthetic data
    }

    // Fallback data based on role
    const fallbackSkills: Record<string, Array<{ skill: string; demandPct: number; trendDirection: string }>> = {
      "Software Engineer": [
        { skill: "TypeScript", demandPct: 85, trendDirection: "up" },
        { skill: "React", demandPct: 82, trendDirection: "up" },
        { skill: "Node.js", demandPct: 78, trendDirection: "stable" },
        { skill: "AWS", demandPct: 75, trendDirection: "up" },
        { skill: "Docker", demandPct: 72, trendDirection: "up" },
        { skill: "PostgreSQL", demandPct: 68, trendDirection: "stable" },
        { skill: "GraphQL", demandPct: 55, trendDirection: "up" },
        { skill: "Kubernetes", demandPct: 52, trendDirection: "up" },
        { skill: "CI/CD", demandPct: 70, trendDirection: "stable" },
        { skill: "System Design", demandPct: 65, trendDirection: "up" },
      ],
      default: [
        { skill: "Python", demandPct: 80, trendDirection: "up" },
        { skill: "SQL", demandPct: 75, trendDirection: "stable" },
        { skill: "Cloud (AWS/GCP)", demandPct: 72, trendDirection: "up" },
        { skill: "Git", demandPct: 70, trendDirection: "stable" },
        { skill: "Docker", demandPct: 65, trendDirection: "up" },
        { skill: "REST APIs", demandPct: 68, trendDirection: "stable" },
        { skill: "Agile/Scrum", demandPct: 60, trendDirection: "stable" },
        { skill: "Communication", demandPct: 55, trendDirection: "up" },
      ],
    };

    const skills = fallbackSkills[role] || fallbackSkills["default"];
    await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(skills));
    res.json({ data: skills });
  } catch (err) { next(err); }
}

export async function getSalaryData(req: Request, res: Response, next: NextFunction) {
  try {
    const role = req.query.role as string || "Software Engineer";
    const cacheKey = `market:salary:${role}`;
    const cached = await redis.get(cacheKey);
    if (cached) return res.json({ data: JSON.parse(cached), cached: true });

    // Salary data by role (realistic India market data in INR)
    const salaryMap: Record<string, { min: number; max: number; median: number }> = {
      "Software Engineer": { min: 600000, max: 3500000, median: 1500000 },
      "Frontend Developer": { min: 500000, max: 3000000, median: 1200000 },
      "Backend Developer": { min: 600000, max: 3200000, median: 1400000 },
      "Full Stack Developer": { min: 700000, max: 3800000, median: 1600000 },
      "Data Scientist": { min: 800000, max: 4000000, median: 1800000 },
      "ML Engineer": { min: 900000, max: 4500000, median: 2000000 },
      "DevOps Engineer": { min: 700000, max: 3500000, median: 1600000 },
      "Cloud Architect": { min: 1200000, max: 5000000, median: 2500000 },
      "Product Manager": { min: 1000000, max: 4500000, median: 2200000 },
      "UI/UX Designer": { min: 500000, max: 2500000, median: 1100000 },
    };

    const data = {
      role,
      currency: "INR",
      ...(salaryMap[role] || { min: 500000, max: 2500000, median: 1200000 }),
    };

    await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(data));
    res.json({ data });
  } catch (err) { next(err); }
}

export async function getTrendingRoles(_req: Request, res: Response, next: NextFunction) {
  try {
    const cacheKey = "market:trending-roles";
    const cached = await redis.get(cacheKey);
    if (cached) return res.json({ data: JSON.parse(cached), cached: true });

    const roles = [
      "ML Engineer",
      "DevOps Engineer",
      "Full Stack Developer",
      "Data Engineer",
      "Cloud Architect",
    ];
    await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(roles));
    res.json({ data: roles });
  } catch (err) { next(err); }
}
