"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  Loader2, AlertTriangle, CheckCircle2, Copy, Download,
  ChevronDown, ChevronUp, Eye, ArrowUpRight, BookOpen,
  Sparkles, Shield, TrendingUp, DollarSign, FileText, Target,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import api from "@/lib/api";
import { cn, formatCurrency } from "@/lib/utils";
import type { Analysis, MissingSkill, RedFlag, Suggestion, RoadmapItem } from "@/types/api";

// ── Score Circle Component ──────────────────────────────────────────────────
function ScoreCircle({ score, label, size = 160 }: { score: number; label: string; size?: number }) {
  const r = (size - 16) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 80 ? "#22c55e" : score >= 60 ? "#f59e0b" : "#ef4444";
  const glowClass = score >= 80 ? "glow-success" : score >= 60 ? "glow-warning" : "glow-danger";

  return (
    <div className={cn("flex flex-col items-center gap-3 p-6 rounded-2xl bg-surface border border-cl-border", glowClass)}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1e1e2e" strokeWidth="8" />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
          className="transition-all duration-[1500ms] ease-out"
          style={{ animation: `score-fill 1.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards` }}
        />
      </svg>
      <div className="absolute flex flex-col items-center" style={{ marginTop: size / 2 - 20 }}>
        <span className="text-4xl font-display font-bold" style={{ color }}>{score}</span>
        <span className="text-xs text-cl-muted">/100</span>
      </div>
      <p className="text-sm font-medium text-cl-muted mt-1">{label}</p>
    </div>
  );
}

// ── Priority Badge ──────────────────────────────────────────────────────────
function PriorityBadge({ priority }: { priority: string }) {
  const styles: Record<string, string> = {
    high: "bg-cl-danger/10 text-cl-danger border-cl-danger/20",
    medium: "bg-cl-warning/10 text-cl-warning border-cl-warning/20",
    low: "bg-cl-primary/10 text-cl-primary border-cl-primary/20",
  };
  return (
    <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase border", styles[priority] || styles.low)}>
      {priority}
    </span>
  );
}

export default function AnalysisPage() {
  const { id } = useParams<{ id: string }>();
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [coverLetter, setCoverLetter] = useState<string | null>(null);
  const [generatingCover, setGeneratingCover] = useState(false);
  const [showRecruiterView, setShowRecruiterView] = useState(false);
  const [rewriteResults, setRewriteResults] = useState<Record<string, Record<string, string>>>({});
  const [rewritingIdx, setRewritingIdx] = useState<number | null>(null);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  // ── Poll for analysis completion ────────────────────────────────────────
  const fetchAnalysis = useCallback(async () => {
    try {
      const res = await api.get(`/analyse/${id}`);
      const data = res.data.data;
      setAnalysis(data);
      if (data.status === "complete" || data.status === "failed") {
        setLoading(false);
      }
      return data.status;
    } catch {
      toast.error("Failed to load analysis");
      setLoading(false);
      return "failed";
    }
  }, [id]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    const poll = async () => {
      const status = await fetchAnalysis();
      if (status === "pending" || status === "processing") {
        interval = setInterval(async () => {
          const s = await fetchAnalysis();
          if (s === "complete" || s === "failed") clearInterval(interval);
        }, 2000);
      }
    };
    poll();
    return () => clearInterval(interval);
  }, [fetchAnalysis]);

  // ── Bullet rewrite handler ──────────────────────────────────────────────
  const handleRewrite = async (text: string, idx: number) => {
    setRewritingIdx(idx);
    try {
      const res = await api.post(`/analyse/${id}/rewrite`, { text, style: "aggressive" });
      setRewriteResults((prev) => ({ ...prev, [idx]: res.data.data.all_styles || res.data.data }));
    } catch {
      toast.error("Rewrite failed");
    } finally {
      setRewritingIdx(null);
    }
  };

  // ── Cover letter handler ────────────────────────────────────────────────
  const handleGenerateCoverLetter = async () => {
    setGeneratingCover(true);
    try {
      const res = await api.post(`/analyse/${id}/cover-letter`);
      setCoverLetter(res.data.data.coverLetter || res.data.data);
      toast.success("Cover letter generated!");
    } catch {
      toast.error("Cover letter generation failed");
    } finally {
      setGeneratingCover(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  // ── Loading state ───────────────────────────────────────────────────────
  if (loading || !analysis) {
    const step = analysis?.status === "processing" ? "Running AI analysis…" : "Preparing your analysis…";
    return (
      <div className="min-h-screen bg-cl-bg flex items-center justify-center">
        <div className="flex flex-col items-center gap-6 max-w-md text-center px-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-full border-2 border-cl-primary/20 flex items-center justify-center">
              <Loader2 className="w-10 h-10 text-cl-primary animate-spin" />
            </div>
            <div className="absolute inset-0 rounded-full border-2 border-cl-primary/10 animate-ping" />
          </div>
          <div>
            <h2 className="text-xl font-display font-semibold mb-2">{step}</h2>
            <p className="text-cl-muted text-sm">This usually takes 15-30 seconds. We&apos;re analyzing your resume against live job data.</p>
          </div>
          <div className="flex items-center gap-2">
            {["Parsing PDF", "Fetching jobs", "AI Analysis", "Complete"].map((s, i) => (
              <div key={s} className="flex items-center gap-1.5">
                <div className={cn("w-2 h-2 rounded-full", i <= 2 ? "bg-cl-primary" : "bg-cl-border")} />
                {i < 3 && <div className={cn("w-6 h-0.5", i < 2 ? "bg-cl-primary" : "bg-cl-border")} />}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (analysis.status === "failed") {
    return (
      <div className="min-h-screen bg-cl-bg flex items-center justify-center">
        <div className="text-center space-y-4 px-6">
          <AlertTriangle className="w-16 h-16 text-cl-danger mx-auto" />
          <h2 className="text-2xl font-display font-bold">Analysis Failed</h2>
          <p className="text-cl-muted max-w-sm">Something went wrong during analysis. Please try uploading your resume again.</p>
        </div>
      </div>
    );
  }

  // ── Parsed data ─────────────────────────────────────────────────────────
  const missingSkills: MissingSkill[] = (analysis.missingSkills as MissingSkill[]) || [];
  const redFlags: RedFlag[] = (analysis.redFlags as RedFlag[]) || [];
  const suggestions: Suggestion[] = (analysis.suggestions as Suggestion[]) || [];
  const roadmap: RoadmapItem[] = (analysis.roadmap as RoadmapItem[]) || [];
  const salaryBefore = analysis.salaryRangeBefore;
  const salaryAfter = analysis.salaryRangeAfter;

  // Skills chart data
  const skillChartData = missingSkills.slice(0, 12).map((s) => ({
    name: s.skill,
    demand: s.demandPct,
    color: s.priority === "high" ? "#ef4444" : s.priority === "medium" ? "#f59e0b" : "#6366f1",
  }));

  return (
    <div className="min-h-screen bg-cl-bg">
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">

        {/* ── A) Score Hero ──────────────────────────────────────────────── */}
        <div className="bg-surface rounded-2xl border border-cl-border p-8 space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-center gap-8">
            <div className="relative">
              <ScoreCircle score={analysis.atsScore || 0} label="ATS Score" />
            </div>
            <div className="relative">
              <ScoreCircle score={analysis.hmScore || 0} label="Hiring Manager Score" />
            </div>
          </div>
          {analysis.personalityFingerprint && (
            <p className="text-center text-cl-muted italic text-sm max-w-lg mx-auto">
              &ldquo;{analysis.personalityFingerprint}&rdquo;
            </p>
          )}
          <div className="flex items-center justify-center gap-2 text-xs text-cl-muted">
            <span>Role: {analysis.jobRole}</span>
            {analysis.targetCompany && (
              <>
                <span>•</span>
                <span>Target: {analysis.targetCompany}</span>
              </>
            )}
          </div>
        </div>

        {/* ── B) Missing Skills ──────────────────────────────────────────── */}
        {missingSkills.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Target className="w-5 h-5 text-cl-primary" />
              <h2 className="text-xl font-display font-semibold">Missing Skills</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {missingSkills.sort((a, b) => {
                const order = { high: 0, medium: 1, low: 2 };
                return (order[a.priority] ?? 2) - (order[b.priority] ?? 2);
              }).map((skill) => (
                <div key={skill.skill} className="bg-surface rounded-2xl border border-cl-border p-5 space-y-3 hover:border-cl-primary/30 transition-colors">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{skill.skill}</h3>
                    <PriorityBadge priority={skill.priority} />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-cl-muted">
                      <span>Demand</span>
                      <span>{skill.demandPct}%</span>
                    </div>
                    <div className="w-full h-2 bg-cl-border rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-1000 ease-out"
                        style={{ width: `${skill.demandPct}%` }}
                      />
                    </div>
                  </div>
                  {skill.salaryImpactInr > 0 && (
                    <p className="text-xs text-cl-success flex items-center gap-1">
                      <ArrowUpRight className="w-3 h-3" />
                      +{formatCurrency(skill.salaryImpactInr)} if you add this
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── C) Red Flags ───────────────────────────────────────────────── */}
        {redFlags.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-cl-danger" />
              <h2 className="text-xl font-display font-semibold">Red Flags</h2>
            </div>
            <div className="space-y-3">
              {redFlags.map((flag, i) => (
                <div
                  key={i}
                  className={cn(
                    "rounded-2xl border p-5 space-y-2",
                    flag.severity === "high"
                      ? "bg-cl-danger/5 border-cl-danger/20"
                      : flag.severity === "medium"
                      ? "bg-cl-warning/5 border-cl-warning/20"
                      : "bg-surface border-cl-border"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <AlertTriangle className={cn("w-4 h-4", flag.severity === "high" ? "text-cl-danger" : flag.severity === "medium" ? "text-cl-warning" : "text-cl-muted")} />
                    <span className="text-sm font-semibold capitalize">{flag.type}</span>
                    <PriorityBadge priority={flag.severity} />
                  </div>
                  <p className="text-sm text-cl-muted">{flag.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── D) Bullet Point Rewriter ───────────────────────────────────── */}
        {suggestions.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-violet-400" />
              <h2 className="text-xl font-display font-semibold">Bullet Point Rewriter</h2>
            </div>
            <div className="space-y-3">
              {suggestions.filter((s) => s.type === "bullet").slice(0, 6).map((s, idx) => (
                <div key={idx} className="bg-surface rounded-2xl border border-cl-border p-5 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="text-xs text-cl-muted mb-1">{s.section}</p>
                      <p className="text-sm">{s.original}</p>
                    </div>
                    <button
                      onClick={() => handleRewrite(s.original, idx)}
                      disabled={rewritingIdx === idx}
                      className="flex-shrink-0 px-4 py-2 rounded-lg bg-cl-primary/10 text-cl-primary text-xs font-medium hover:bg-cl-primary/20 transition-colors disabled:opacity-50"
                    >
                      {rewritingIdx === idx ? <Loader2 className="w-4 h-4 animate-spin" /> : "Rewrite"}
                    </button>
                  </div>
                  {/* AI suggested rewrite */}
                  {s.rewritten && (
                    <div className="bg-cl-success/5 border border-cl-success/20 rounded-xl p-3">
                      <p className="text-xs text-cl-success mb-1">AI Suggestion</p>
                      <p className="text-sm">{s.rewritten}</p>
                      <button
                        onClick={() => copyToClipboard(s.rewritten)}
                        className="mt-2 flex items-center gap-1 text-xs text-cl-muted hover:text-foreground"
                      >
                        <Copy className="w-3 h-3" /> Copy
                      </button>
                    </div>
                  )}
                  {/* Rewrite results from API */}
                  {rewriteResults[idx] && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {(["conservative", "aggressive", "startup"] as const).map((style) => (
                        <div key={style} className="bg-cl-bg rounded-xl p-3 space-y-2">
                          <p className="text-xs font-semibold capitalize text-cl-primary">{style}</p>
                          <p className="text-sm">{rewriteResults[idx][style]}</p>
                          <button onClick={() => copyToClipboard(rewriteResults[idx][style])} className="flex items-center gap-1 text-xs text-cl-muted hover:text-foreground">
                            <Copy className="w-3 h-3" /> Copy
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── E) Salary Intelligence ─────────────────────────────────────── */}
        {salaryBefore && salaryAfter && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <DollarSign className="w-5 h-5 text-cl-success" />
              <h2 className="text-xl font-display font-semibold">Salary Intelligence</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-surface rounded-2xl border border-cl-border p-6 space-y-3">
                <p className="text-sm text-cl-muted">Current Resume</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-display font-bold">{formatCurrency(salaryBefore.min)}</span>
                  <span className="text-cl-muted">—</span>
                  <span className="text-2xl font-display font-bold">{formatCurrency(salaryBefore.max)}</span>
                </div>
                <div className="w-full h-3 bg-cl-border rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-cl-warning to-cl-danger" style={{ width: "60%" }} />
                </div>
              </div>
              <div className="bg-surface rounded-2xl border border-cl-success/20 p-6 space-y-3 glow-success">
                <p className="text-sm text-cl-success">After Adding Top Skills</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-display font-bold text-cl-success">{formatCurrency(salaryAfter.min)}</span>
                  <span className="text-cl-muted">—</span>
                  <span className="text-2xl font-display font-bold text-cl-success">{formatCurrency(salaryAfter.max)}</span>
                </div>
                <div className="w-full h-3 bg-cl-border rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-cl-success to-emerald-400" style={{ width: "85%" }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── F) Skill Demand Chart ──────────────────────────────────────── */}
        {skillChartData.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-5 h-5 text-indigo-400" />
              <h2 className="text-xl font-display font-semibold">Skill Demand Heatmap</h2>
            </div>
            <div className="bg-surface rounded-2xl border border-cl-border p-6" style={{ height: 400 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={skillChartData} layout="vertical" margin={{ left: 80 }}>
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 12 }} />
                  <YAxis type="category" dataKey="name" tick={{ fill: "#f8fafc", fontSize: 12 }} width={80} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#111118", border: "1px solid #1e1e2e", borderRadius: 12, color: "#f8fafc" }}
                    formatter={(value: number) => [`${value}%`, "Demand"]}
                  />
                  <Bar dataKey="demand" radius={[0, 6, 6, 0]}>
                    {skillChartData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* ── G) Learning Roadmap ────────────────────────────────────────── */}
        {roadmap.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-cyan-400" />
              <h2 className="text-xl font-display font-semibold">Learning Roadmap</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[1, 2, 3].map((week) => {
                const weekItems = roadmap.filter((r) => r.week === week);
                return (
                  <div key={week} className="bg-surface rounded-2xl border border-cl-border p-5 space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-cl-primary/10 flex items-center justify-center text-sm font-bold text-cl-primary">
                        W{week}
                      </div>
                      <h3 className="font-semibold">Week {week}</h3>
                    </div>
                    {weekItems.map((item, i) => (
                      <div key={i} className="space-y-1">
                        <p className="text-sm font-medium">{item.skill}</p>
                        {item.resources?.map((url, ri) => (
                          <a
                            key={ri}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-cl-primary hover:text-indigo-400 flex items-center gap-1 truncate"
                          >
                            <ArrowUpRight className="w-3 h-3" />
                            {url.replace(/https?:\/\//, "").slice(0, 40)}
                          </a>
                        ))}
                      </div>
                    ))}
                    {weekItems.length === 0 && (
                      <p className="text-xs text-cl-muted">No items for this week.</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── H) Cover Letter Generator ──────────────────────────────────── */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-violet-400" />
            <h2 className="text-xl font-display font-semibold">Cover Letter Generator</h2>
          </div>
          <div className="bg-surface rounded-2xl border border-cl-border p-6 space-y-4">
            {coverLetter ? (
              <>
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  rows={12}
                  className="w-full bg-cl-bg border border-cl-border rounded-xl p-4 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-cl-primary/50 resize-y"
                />
                <div className="flex gap-3">
                  <button
                    onClick={() => copyToClipboard(coverLetter)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cl-primary/10 text-cl-primary text-sm font-medium hover:bg-cl-primary/20 transition-colors"
                  >
                    <Copy className="w-4 h-4" /> Copy
                  </button>
                  <button
                    onClick={() => {
                      const blob = new Blob([coverLetter], { type: "text/plain" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "cover_letter.txt";
                      a.click();
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 text-foreground text-sm font-medium hover:bg-white/10 transition-colors border border-cl-border"
                  >
                    <Download className="w-4 h-4" /> Download .txt
                  </button>
                </div>
              </>
            ) : (
              <button
                onClick={handleGenerateCoverLetter}
                disabled={generatingCover}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 font-semibold transition-all shadow-lg shadow-violet-500/25 disabled:opacity-50"
              >
                {generatingCover ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                Generate Cover Letter
              </button>
            )}
          </div>
        </div>

        {/* ── I) Recruiter View Mode ─────────────────────────────────────── */}
        <div className="space-y-4">
          <button
            onClick={() => setShowRecruiterView(!showRecruiterView)}
            className="flex items-center gap-3 text-cl-muted hover:text-foreground transition-colors"
          >
            <Eye className="w-5 h-5" />
            <span className="text-xl font-display font-semibold">Recruiter ATS View</span>
            {showRecruiterView ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {showRecruiterView && (
            <div className="bg-surface rounded-2xl border border-cl-border p-6">
              <p className="text-xs text-cl-muted mb-3">This is what an ATS parser sees from your resume:</p>
              <div className="bg-cl-bg rounded-xl p-4 font-mono text-sm leading-relaxed text-cl-muted whitespace-pre-wrap max-h-96 overflow-y-auto">
                {analysis.personalityFingerprint || "Resume text data not available in this view. Full text is processed server-side for privacy."}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
