"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  FileText,
  TrendingUp,
  Zap,
  Clock,
  ChevronRight,
  Loader2,
  BarChart3,
  Target,
  Sparkles,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useResumeStore } from "@/store/useResumeStore";
import { JOB_ROLES, COMPANY_TYPES, PLAN_LIMITS } from "@/lib/constants";
import api from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Analysis, Resume } from "@/types/api";

// ── Upload states ───────────────────────────────────────────────────────────
type UploadStep = "idle" | "uploading" | "parsing" | "fetching" | "analysing" | "complete";
const STEP_LABELS: Record<UploadStep, string> = {
  idle: "",
  uploading: "Uploading PDF…",
  parsing: "Parsing resume text…",
  fetching: "Fetching live job data…",
  analysing: "Running AI analysis…",
  complete: "Analysis complete!",
};

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { resumes, setResumes } = useResumeStore();
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [loading, setLoading] = useState(true);

  // Upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [jobRole, setJobRole] = useState(JOB_ROLES[0]);
  const [companyType, setCompanyType] = useState(COMPANY_TYPES[0]);
  const [uploadStep, setUploadStep] = useState<UploadStep>("idle");

  // ── Fetch data ──────────────────────────────────────────────────────────
  const fetchData = useCallback(async () => {
    try {
      const [resumeRes, analysisRes] = await Promise.allSettled([
        api.get("/resume/"),
        api.get("/analyse/recent"),
      ]);
      if (resumeRes.status === "fulfilled") setResumes(resumeRes.value.data.data);
      if (analysisRes.status === "fulfilled") setAnalyses(analysisRes.value.data.data || []);
    } catch {
      // Non-critical — show empty state
    } finally {
      setLoading(false);
    }
  }, [setResumes]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── Dropzone ────────────────────────────────────────────────────────────
  const onDrop = useCallback((accepted: File[]) => {
    if (accepted.length > 0) setSelectedFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxSize: 5 * 1024 * 1024,
    multiple: false,
    onDropRejected: () => toast.error("Only PDF files under 5MB are accepted."),
  });

  // ── Analysis flow ───────────────────────────────────────────────────────
  const handleAnalyse = async () => {
    if (!selectedFile) return toast.error("Please select a PDF file first.");

    try {
      // Step 1: Upload
      setUploadStep("uploading");
      const formData = new FormData();
      formData.append("resume", selectedFile);
      formData.append("label", selectedFile.name.replace(".pdf", ""));
      const uploadRes = await api.post("/resume/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const resume: Resume = uploadRes.data.data;

      // Step 2: Start analysis
      setUploadStep("parsing");
      await new Promise((r) => setTimeout(r, 500));
      setUploadStep("fetching");
      await new Promise((r) => setTimeout(r, 500));
      setUploadStep("analysing");

      const analyseRes = await api.post("/analyse/", {
        resumeId: resume.id,
        jobRole,
        targetCompany: companyType,
      });

      setUploadStep("complete");
      toast.success("Analysis started! Redirecting…");

      setTimeout(() => {
        router.push(`/analyse/${analyseRes.data.data.analysisId}`);
      }, 1000);
    } catch (err: unknown) {
      setUploadStep("idle");
      const error = err as { response?: { data?: { error?: string; code?: string } } };
      if (error.response?.data?.code === "PLAN_LIMIT") {
        toast.error("Free plan limit reached. Upgrade to Pro for unlimited analyses.");
      } else {
        toast.error(error.response?.data?.error || "Upload failed. Please try again.");
      }
    }
  };

  // ── Stats ───────────────────────────────────────────────────────────────
  const avgScore = analyses.length > 0
    ? Math.round(analyses.filter((a) => a.atsScore).reduce((sum, a) => sum + (a.atsScore || 0), 0) / analyses.filter((a) => a.atsScore).length)
    : 0;

  const planLimit = PLAN_LIMITS[user?.plan as keyof typeof PLAN_LIMITS || "free"];
  const usedAnalyses = user?.analysesUsedThisMonth || 0;

  const scoreColor = (score: number) =>
    score >= 80 ? "text-cl-success" : score >= 60 ? "text-cl-warning" : "text-cl-danger";

  const scoreGlow = (score: number) =>
    score >= 80 ? "glow-success" : score >= 60 ? "glow-warning" : "glow-danger";

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl">
      {/* ── Welcome Hero ─────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">
            Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">{user?.name || "there"}</span>
          </h1>
          <p className="text-cl-muted mt-1">
            {usedAnalyses} / {planLimit.analysesPerMonth === Infinity ? "∞" : planLimit.analysesPerMonth} analyses used this month
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-cl-primary/10 text-cl-primary border border-cl-primary/20 capitalize">
            {user?.plan || "free"} plan
          </span>
        </div>
      </div>

      {/* ── Quick Stats Row ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Avg ATS Score", value: avgScore ? `${avgScore}%` : "—", icon: Target, color: avgScore ? scoreColor(avgScore) : "text-cl-muted" },
          { label: "Total Analyses", value: analyses.length || 0, icon: BarChart3, color: "text-cl-primary" },
          { label: "Resumes Uploaded", value: resumes.length || 0, icon: FileText, color: "text-violet-400" },
          { label: "This Month", value: usedAnalyses, icon: TrendingUp, color: "text-cyan-400" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-surface rounded-2xl border border-cl-border p-5 flex items-center gap-4 hover:border-cl-primary/30 transition-colors"
          >
            <div className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center">
              <stat.icon className={cn("w-5 h-5", stat.color)} />
            </div>
            <div>
              <p className="text-2xl font-display font-bold">{stat.value}</p>
              <p className="text-xs text-cl-muted">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Resume Upload Card ───────────────────────────────────────────── */}
      <div className="bg-surface rounded-2xl border border-cl-border p-6 lg:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cl-primary/10 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-cl-primary" />
          </div>
          <div>
            <h2 className="text-xl font-display font-semibold">Analyse New Resume</h2>
            <p className="text-sm text-cl-muted">Upload a PDF and get AI-powered insights in seconds.</p>
          </div>
        </div>

        {uploadStep !== "idle" ? (
          /* Upload progress */
          <div className="space-y-4 py-8">
            <div className="flex flex-col items-center gap-4">
              {uploadStep === "complete" ? (
                <div className="w-16 h-16 rounded-full bg-cl-success/10 flex items-center justify-center">
                  <Zap className="w-8 h-8 text-cl-success" />
                </div>
              ) : (
                <Loader2 className="w-10 h-10 text-cl-primary animate-spin" />
              )}
              <p className="text-lg font-medium">{STEP_LABELS[uploadStep]}</p>
            </div>
            {/* Progress steps */}
            <div className="flex items-center justify-center gap-2 max-w-md mx-auto">
              {(["uploading", "parsing", "fetching", "analysing", "complete"] as UploadStep[]).map((step, i) => {
                const steps: UploadStep[] = ["uploading", "parsing", "fetching", "analysing", "complete"];
                const currentIdx = steps.indexOf(uploadStep);
                const stepIdx = i;
                return (
                  <div key={step} className="flex items-center gap-2">
                    <div
                      className={cn(
                        "w-2.5 h-2.5 rounded-full transition-all duration-500",
                        stepIdx <= currentIdx ? "bg-cl-primary scale-110" : "bg-cl-border"
                      )}
                    />
                    {i < steps.length - 1 && (
                      <div className={cn("w-8 h-0.5 transition-colors duration-500", stepIdx < currentIdx ? "bg-cl-primary" : "bg-cl-border")} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Upload form */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Dropzone */}
            <div
              {...getRootProps()}
              className={cn(
                "border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300",
                isDragActive
                  ? "border-cl-primary bg-cl-primary/5"
                  : selectedFile
                  ? "border-cl-success/50 bg-cl-success/5"
                  : "border-cl-border hover:border-cl-primary/50 hover:bg-white/[0.02]"
              )}
            >
              <input {...getInputProps()} />
              <div className="flex flex-col items-center gap-3">
                {selectedFile ? (
                  <>
                    <FileText className="w-10 h-10 text-cl-success" />
                    <p className="font-medium text-cl-success">{selectedFile.name}</p>
                    <p className="text-xs text-cl-muted">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  </>
                ) : (
                  <>
                    <Upload className="w-10 h-10 text-cl-muted" />
                    <p className="font-medium">
                      {isDragActive ? "Drop your PDF here" : "Drag & drop your resume PDF"}
                    </p>
                    <p className="text-xs text-cl-muted">PDF only, max 5MB</p>
                  </>
                )}
              </div>
            </div>

            {/* Options + CTA */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="job-role-select" className="text-sm font-medium">Target Job Role</label>
                <select
                  id="job-role-select"
                  value={jobRole}
                  onChange={(e) => setJobRole(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-cl-bg border border-cl-border text-foreground focus:outline-none focus:ring-2 focus:ring-cl-primary/50 transition-all"
                >
                  {JOB_ROLES.map((role) => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="company-type-select" className="text-sm font-medium">Target Company Type</label>
                <select
                  id="company-type-select"
                  value={companyType}
                  onChange={(e) => setCompanyType(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-cl-bg border border-cl-border text-foreground focus:outline-none focus:ring-2 focus:ring-cl-primary/50 transition-all"
                >
                  {COMPANY_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleAnalyse}
                disabled={!selectedFile}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-6 py-3.5 rounded-xl font-semibold transition-all duration-300 shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 disabled:opacity-40 disabled:cursor-not-allowed mt-2"
              >
                <Zap className="w-4 h-4" />
                Analyse Resume
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Recent Analyses ──────────────────────────────────────────────── */}
      <div className="space-y-4">
        <h2 className="text-xl font-display font-semibold">Recent Analyses</h2>

        {loading ? (
          /* Skeleton loader */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-surface rounded-2xl border border-cl-border p-5 animate-pulse space-y-3">
                <div className="h-4 bg-cl-border rounded w-2/3" />
                <div className="h-3 bg-cl-border rounded w-1/2" />
                <div className="h-8 bg-cl-border rounded w-1/3" />
              </div>
            ))}
          </div>
        ) : analyses.length === 0 ? (
          /* Empty state */
          <div className="bg-surface rounded-2xl border border-cl-border p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-cl-primary/10 flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-cl-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No analyses yet</h3>
            <p className="text-cl-muted text-sm max-w-sm mx-auto">
              Upload your first resume above to get AI-powered ATS scoring, skill gap analysis, and career intelligence.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analyses.map((analysis) => (
              <button
                key={analysis.id}
                onClick={() => router.push(`/analyse/${analysis.id}`)}
                className="bg-surface rounded-2xl border border-cl-border p-5 text-left hover:border-cl-primary/30 transition-all duration-200 group"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium truncate">{analysis.jobRole}</span>
                  <span
                    className={cn(
                      "px-2.5 py-0.5 rounded-full text-xs font-medium capitalize",
                      analysis.status === "complete"
                        ? "bg-cl-success/10 text-cl-success"
                        : analysis.status === "processing"
                        ? "bg-cl-warning/10 text-cl-warning"
                        : analysis.status === "failed"
                        ? "bg-cl-danger/10 text-cl-danger"
                        : "bg-cl-primary/10 text-cl-primary"
                    )}
                  >
                    {analysis.status}
                  </span>
                </div>

                {analysis.atsScore !== undefined && analysis.atsScore !== null && (
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className={cn("text-3xl font-display font-bold", scoreColor(analysis.atsScore))}>
                      {analysis.atsScore}
                    </span>
                    <span className="text-sm text-cl-muted">ATS Score</span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-xs text-cl-muted flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(analysis.createdAt).toLocaleDateString()}
                  </span>
                  <ChevronRight className="w-4 h-4 text-cl-muted group-hover:text-cl-primary transition-colors" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
