// All shared API types — keep in sync with backend /src/types/

export type Plan = "free" | "pro" | "enterprise";
export type AnalysisStatus = "pending" | "processing" | "complete" | "failed";

export interface User {
  id: string;
  email: string;
  name: string;
  plan: Plan;
  analysesUsedThisMonth: number;
  createdAt: string;
}

export interface Resume {
  id: string;
  userId: string;
  fileUrl: string;
  rawText?: string;
  parsedSections?: ParsedSections;
  label?: string;
  version: number;
  createdAt: string;
}

export interface ParsedSections {
  summary?: string;
  experience?: ExperienceItem[];
  skills?: string[];
  education?: EducationItem[];
  projects?: ProjectItem[];
  certifications?: string[];
}

export interface ExperienceItem {
  company: string;
  role: string;
  duration: string;
  bullets: string[];
}

export interface EducationItem {
  institution: string;
  degree: string;
  year: string;
}

export interface ProjectItem {
  name: string;
  description: string;
  tech: string[];
}

export interface Analysis {
  id: string;
  resumeId: string;
  jobRole: string;
  targetCompany?: string;
  atsScore: number;
  hmScore: number;
  missingSkills: MissingSkill[];
  suggestions: Suggestion[];
  redFlags: RedFlag[];
  salaryRangeBefore: SalaryRange;
  salaryRangeAfter: SalaryRange;
  personalityFingerprint?: string;
  roadmap?: RoadmapItem[];
  status: AnalysisStatus;
  createdAt: string;
}

export interface MissingSkill {
  skill: string;
  demandPct: number;
  priority: "high" | "medium" | "low";
  salaryImpactInr: number;
}

export interface Suggestion {
  section: string;
  original: string;
  rewritten: string;
  type: "bullet" | "summary" | "formatting";
}

export interface RedFlag {
  type: string;
  description: string;
  severity: "high" | "medium" | "low";
}

export interface SalaryRange {
  min: number;
  max: number;
  currency: string;
}

export interface RoadmapItem {
  skill: string;
  week: number;
  resources: string[];
}

export interface TrendingSkill {
  skill: string;
  demandPct: number;
  trendDirection: "up" | "down" | "stable";
}

export interface JobApplication {
  id: string;
  userId: string;
  company: string;
  role: string;
  appliedAt: string;
  resumeId?: string;
  status: "applied" | "interview" | "offer" | "rejected";
  notes?: string;
}

// API response wrappers
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  error: string;
  code?: string;
  statusCode: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
