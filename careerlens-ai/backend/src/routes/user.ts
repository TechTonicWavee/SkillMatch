import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { getProfile, updateProfile, getTracker, addTrackerEntry } from "../controllers/userController";
export const userRouter = Router();
userRouter.use(requireAuth);
userRouter.get("/profile", getProfile);
userRouter.patch("/profile", updateProfile);
userRouter.get("/tracker", getTracker);
userRouter.post("/tracker", addTrackerEntry);
