export const JOB_ROLES = [
  "Software Engineer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Scientist",
  "ML Engineer",
  "DevOps Engineer",
  "Cloud Architect",
  "Product Manager",
  "UI/UX Designer",
  "Android Developer",
  "iOS Developer",
  "QA Engineer",
  "Security Engineer",
  "Data Engineer",
  "Blockchain Developer",
  "Site Reliability Engineer",
  "System Design Architect",
  "Business Analyst",
  "Scrum Master",
] as const;

export type JobRole = (typeof JOB_ROLES)[number];

export const COMPANY_TYPES = [
  "FAANG / Big Tech",
  "Indian Product Company",
  "Indian IT Services (TCS, Infosys, Wipro)",
  "Startup (Seed / Series A)",
  "Startup (Series B+)",
  "MNC India Office",
  "Government / PSU",
] as const;

export const PLAN_LIMITS = {
  free: { analysesPerMonth: 3, resumeVersions: 1 },
  pro: { analysesPerMonth: Infinity, resumeVersions: 5 },
  enterprise: { analysesPerMonth: Infinity, resumeVersions: 20 },
} as const;

export const MAX_FILE_SIZE_MB = 5;
export const ACCEPTED_FILE_TYPES = ["application/pdf"];
