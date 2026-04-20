import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { getTrendingSkills, getSalaryData, getTrendingRoles } from "../controllers/marketController";
export const marketRouter = Router();
marketRouter.use(requireAuth);
marketRouter.get("/skills", getTrendingSkills);
marketRouter.get("/salary", getSalaryData);
marketRouter.get("/roles/trending", getTrendingRoles);
