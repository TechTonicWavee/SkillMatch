"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import {
  Plus, Briefcase, CheckCircle2, XCircle, MessageSquare,
  Loader2, Filter, Calendar, Building2, X,
} from "lucide-react";
import api from "@/lib/api";
import { cn } from "@/lib/utils";
import type { JobApplication } from "@/types/api";

const STATUS_OPTIONS = ["applied", "interview", "offer", "rejected"] as const;

const statusConfig: Record<string, { color: string; bg: string; icon: React.ElementType }> = {
  applied: { color: "text-cl-primary", bg: "bg-cl-primary/10", icon: Briefcase },
  interview: { color: "text-cl-warning", bg: "bg-cl-warning/10", icon: MessageSquare },
  offer: { color: "text-cl-success", bg: "bg-cl-success/10", icon: CheckCircle2 },
  rejected: { color: "text-cl-danger", bg: "bg-cl-danger/10", icon: XCircle },
};

export default function TrackerPage() {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state
  const [formCompany, setFormCompany] = useState("");
  const [formRole, setFormRole] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [adding, setAdding] = useState(false);

  const fetchApplications = useCallback(async () => {
    try {
      const res = await api.get("/user/tracker");
      setApplications(res.data.data || []);
    } catch {
      // Non-critical
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleAdd = async () => {
    if (!formCompany.trim() || !formRole.trim()) {
      toast.error("Company and role are required.");
      return;
    }
    setAdding(true);
    try {
      const res = await api.post("/user/tracker", {
        company: formCompany,
        role: formRole,
        notes: formNotes || undefined,
      });
      setApplications((prev) => [res.data.data, ...prev]);
      toast.success("Application added!");
      setShowAddModal(false);
      setFormCompany("");
      setFormRole("");
      setFormNotes("");
    } catch {
      toast.error("Failed to add application");
    } finally {
      setAdding(false);
    }
  };

  const filtered = filterStatus
    ? applications.filter((a) => a.status === filterStatus)
    : applications;

  // Stats
  const total = applications.length;
  const interviews = applications.filter((a) => a.status === "interview").length;
  const offers = applications.filter((a) => a.status === "offer").length;
  const responseRate = total > 0 ? Math.round(((interviews + offers) / total) * 100) : 0;

  return (
    <div className="min-h-screen bg-cl-bg">
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Job Application Tracker</h1>
            <p className="text-cl-muted mt-1">Track your applications and measure your response rate.</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 font-semibold text-sm transition-all shadow-lg shadow-indigo-500/25"
          >
            <Plus className="w-4 h-4" />
            Add Application
          </button>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Applied", value: total, color: "text-cl-primary" },
            { label: "Interviews", value: interviews, color: "text-cl-warning" },
            { label: "Offers", value: offers, color: "text-cl-success" },
            { label: "Response Rate", value: `${responseRate}%`, color: "text-cyan-400" },
          ].map((stat) => (
            <div key={stat.label} className="bg-surface rounded-2xl border border-cl-border p-5 text-center">
              <p className={cn("text-3xl font-display font-bold", stat.color)}>{stat.value}</p>
              <p className="text-xs text-cl-muted mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-cl-muted" />
          <button
            onClick={() => setFilterStatus(null)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
              !filterStatus ? "bg-cl-primary/10 text-cl-primary" : "text-cl-muted hover:text-foreground"
            )}
          >
            All
          </button>
          {STATUS_OPTIONS.map((status) => {
            const cfg = statusConfig[status];
            return (
              <button
                key={status}
                onClick={() => setFilterStatus(filterStatus === status ? null : status)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors",
                  filterStatus === status ? `${cfg.bg} ${cfg.color}` : "text-cl-muted hover:text-foreground"
                )}
              >
                {status}
              </button>
            );
          })}
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-cl-primary animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-surface rounded-2xl border border-cl-border p-12 text-center">
            <Briefcase className="w-12 h-12 text-cl-muted mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No applications yet</h3>
            <p className="text-cl-muted text-sm">Click &quot;Add Application&quot; to start tracking your job applications.</p>
          </div>
        ) : (
          <div className="bg-surface rounded-2xl border border-cl-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-cl-border">
                    <th className="text-left text-xs font-medium text-cl-muted uppercase tracking-wider px-5 py-3">Company</th>
                    <th className="text-left text-xs font-medium text-cl-muted uppercase tracking-wider px-5 py-3">Role</th>
                    <th className="text-left text-xs font-medium text-cl-muted uppercase tracking-wider px-5 py-3">Applied</th>
                    <th className="text-left text-xs font-medium text-cl-muted uppercase tracking-wider px-5 py-3">Status</th>
                    <th className="text-left text-xs font-medium text-cl-muted uppercase tracking-wider px-5 py-3">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((app) => {
                    const cfg = statusConfig[app.status] || statusConfig.applied;
                    const Icon = cfg.icon;
                    return (
                      <tr key={app.id} className="border-b border-cl-border/50 hover:bg-white/[0.02] transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-cl-primary/10 flex items-center justify-center">
                              <Building2 className="w-4 h-4 text-cl-primary" />
                            </div>
                            <span className="font-medium text-sm">{app.company}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-sm">{app.role}</td>
                        <td className="px-5 py-4 text-sm text-cl-muted">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3 h-3" />
                            {new Date(app.appliedAt).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize", cfg.bg, cfg.color)}>
                            <Icon className="w-3 h-3" />
                            {app.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-sm text-cl-muted max-w-[200px] truncate">
                          {app.notes || "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Add Application Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
            <div className="bg-surface rounded-2xl border border-cl-border p-6 w-full max-w-md space-y-5 animate-slide-up">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-display font-semibold">Add Application</h2>
                <button onClick={() => setShowAddModal(false)} className="text-cl-muted hover:text-foreground transition-colors" aria-label="Close modal">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="tracker-company" className="text-sm font-medium">Company</label>
                  <input
                    id="tracker-company"
                    type="text"
                    placeholder="Google, Microsoft, etc."
                    value={formCompany}
                    onChange={(e) => setFormCompany(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-cl-bg border border-cl-border text-foreground placeholder-cl-muted/50 focus:outline-none focus:ring-2 focus:ring-cl-primary/50 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="tracker-role" className="text-sm font-medium">Role</label>
                  <input
                    id="tracker-role"
                    type="text"
                    placeholder="Software Engineer"
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-cl-bg border border-cl-border text-foreground placeholder-cl-muted/50 focus:outline-none focus:ring-2 focus:ring-cl-primary/50 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="tracker-notes" className="text-sm font-medium">Notes (optional)</label>
                  <textarea
                    id="tracker-notes"
                    rows={3}
                    placeholder="Applied via LinkedIn, referred by..."
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-cl-bg border border-cl-border text-foreground placeholder-cl-muted/50 focus:outline-none focus:ring-2 focus:ring-cl-primary/50 transition-all resize-none"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-3 rounded-xl border border-cl-border text-sm font-medium hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAdd}
                  disabled={adding}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-sm font-semibold transition-all disabled:opacity-50"
                >
                  {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  Add
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
