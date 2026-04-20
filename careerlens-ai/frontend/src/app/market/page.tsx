"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import {
  TrendingUp, TrendingDown, Minus, DollarSign,
  Loader2, BarChart3, Flame, ArrowUpRight,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import api from "@/lib/api";
import { cn, formatCurrency } from "@/lib/utils";
import { JOB_ROLES } from "@/lib/constants";
import type { TrendingSkill } from "@/types/api";

interface SalaryData {
  role: string;
  currency: string;
  min: number;
  max: number;
  median: number;
}

export default function MarketPage() {
  const [selectedRole, setSelectedRole] = useState(JOB_ROLES[0]);
  const [skills, setSkills] = useState<TrendingSkill[]>([]);
  const [salary, setSalary] = useState<SalaryData | null>(null);
  const [trendingRoles, setTrendingRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMarketData = useCallback(async (role: string) => {
    setLoading(true);
    try {
      const [skillsRes, salaryRes, rolesRes] = await Promise.allSettled([
        api.get(`/market/skills?role=${encodeURIComponent(role)}`),
        api.get(`/market/salary?role=${encodeURIComponent(role)}`),
        api.get("/market/roles/trending"),
      ]);
      if (skillsRes.status === "fulfilled") setSkills(skillsRes.value.data.data || []);
      if (salaryRes.status === "fulfilled") setSalary(salaryRes.value.data.data);
      if (rolesRes.status === "fulfilled") setTrendingRoles(rolesRes.value.data.data || []);
    } catch {
      toast.error("Failed to load market data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMarketData(selectedRole);
  }, [selectedRole, fetchMarketData]);

  const handleRoleChange = (role: string) => {
    setSelectedRole(role);
  };

  const trendIcon = (dir: string) => {
    if (dir === "up") return <TrendingUp className="w-4 h-4 text-cl-success" />;
    if (dir === "down") return <TrendingDown className="w-4 h-4 text-cl-danger" />;
    return <Minus className="w-4 h-4 text-cl-primary" />;
  };

  const trendColor = (dir: string) => {
    if (dir === "up") return "#22c55e";
    if (dir === "down") return "#ef4444";
    return "#6366f1";
  };

  const chartData = skills.map((s) => ({
    name: s.skill,
    demand: s.demandPct,
    color: trendColor(s.trendDirection),
  }));

  return (
    <div className="min-h-screen bg-cl-bg">
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-display font-bold">Market Intelligence</h1>
          <p className="text-cl-muted mt-1">Live job market data and trending skills analysis.</p>
        </div>

        {/* ── A) Role Selector ───────────────────────────────────────────── */}
        <div className="bg-surface rounded-2xl border border-cl-border p-6">
          <label htmlFor="market-role-select" className="text-sm font-medium mb-2 block">Select Job Role</label>
          <select
            id="market-role-select"
            value={selectedRole}
            onChange={(e) => handleRoleChange(e.target.value)}
            className="w-full max-w-md px-4 py-3 rounded-xl bg-cl-bg border border-cl-border text-foreground focus:outline-none focus:ring-2 focus:ring-cl-primary/50 transition-all"
          >
            {JOB_ROLES.map((role) => (
              <option key={role} value={role}>{role}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-cl-primary animate-spin" />
          </div>
        ) : (
          <>
            {/* ── B) Trending Skills Heatmap ──────────────────────────────── */}
            {chartData.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <BarChart3 className="w-5 h-5 text-cl-primary" />
                  <h2 className="text-xl font-display font-semibold">Trending Skills for {selectedRole}</h2>
                </div>
                <div className="bg-surface rounded-2xl border border-cl-border p-6" style={{ height: 400 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical" margin={{ left: 100 }}>
                      <XAxis type="number" domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 12 }} />
                      <YAxis type="category" dataKey="name" tick={{ fill: "#f8fafc", fontSize: 12 }} width={100} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "#111118", border: "1px solid #1e1e2e", borderRadius: 12, color: "#f8fafc" }}
                        formatter={(value: number) => [`${value}%`, "Demand"]}
                      />
                      <Bar dataKey="demand" radius={[0, 6, 6, 0]}>
                        {chartData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Skills list with trend indicators */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {skills.map((skill) => (
                    <div
                      key={skill.skill}
                      className="flex items-center justify-between bg-surface rounded-xl border border-cl-border px-4 py-3 hover:border-cl-primary/30 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        {trendIcon(skill.trendDirection)}
                        <span className="text-sm font-medium">{skill.skill}</span>
                      </div>
                      <span className="text-sm font-display font-bold text-cl-muted">{skill.demandPct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── C) Salary Intelligence Panel ───────────────────────────── */}
            {salary && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-cl-success" />
                  <h2 className="text-xl font-display font-semibold">Salary Intelligence</h2>
                </div>
                <div className="bg-surface rounded-2xl border border-cl-border p-6 space-y-6">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-cl-muted text-xs mb-1">Minimum</p>
                      <p className="text-2xl font-display font-bold">{formatCurrency(salary.min)}</p>
                    </div>
                    <div>
                      <p className="text-cl-primary text-xs mb-1">Median</p>
                      <p className="text-2xl font-display font-bold text-cl-primary">{formatCurrency(salary.median)}</p>
                    </div>
                    <div>
                      <p className="text-cl-muted text-xs mb-1">Maximum</p>
                      <p className="text-2xl font-display font-bold">{formatCurrency(salary.max)}</p>
                    </div>
                  </div>
                  <div className="w-full h-3 bg-cl-border rounded-full overflow-hidden relative">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cl-warning via-cl-primary to-cl-success"
                      style={{ width: "100%" }}
                    />
                    {/* Median marker */}
                    <div
                      className="absolute top-0 w-1 h-full bg-white rounded-full"
                      style={{ left: `${((salary.median - salary.min) / (salary.max - salary.min)) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-cl-muted text-center">
                    Salary range for {salary.role} in India (INR/year)
                  </p>
                </div>
              </div>
            )}

            {/* ── D) Trending Roles Widget ────────────────────────────────── */}
            {trendingRoles.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Flame className="w-5 h-5 text-cl-warning" />
                  <h2 className="text-xl font-display font-semibold">Trending Roles</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {trendingRoles.slice(0, 5).map((role, i) => (
                    <button
                      key={role}
                      onClick={() => handleRoleChange(role as typeof selectedRole)}
                      className={cn(
                        "bg-surface rounded-2xl border border-cl-border p-5 text-left hover:border-cl-primary/30 transition-all group",
                        selectedRole === role && "border-cl-primary/50 bg-cl-primary/5"
                      )}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg font-display font-bold text-cl-primary">#{i + 1}</span>
                        <ArrowUpRight className="w-4 h-4 text-cl-success" />
                      </div>
                      <p className="text-sm font-medium group-hover:text-cl-primary transition-colors">{role}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
