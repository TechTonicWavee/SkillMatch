"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ScoreCardProps { label: string; score: number; description?: string; className?: string; }

export function ScoreCard({ label, score, description, className }: ScoreCardProps) {
  const color = score >= 80 ? "text-green-500" : score >= 60 ? "text-yellow-500" : score >= 40 ? "text-orange-500" : "text-red-500";
  const bg = score >= 80 ? "bg-green-500" : score >= 60 ? "bg-yellow-500" : score >= 40 ? "bg-orange-500" : "bg-red-500";
  return (
    <div className={cn("rounded-2xl border bg-card p-6 flex flex-col items-center gap-3", className)}>
      <p className="text-sm text-muted-foreground font-medium">{label}</p>
      <motion.span className={cn("text-6xl font-bold tabular-nums", color)} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 15 }}>
        {score}
      </motion.span>
      <div className="w-full bg-muted rounded-full h-2">
        <motion.div className={cn("h-2 rounded-full", bg)} initial={{ width: 0 }} animate={{ width: `${score}%` }} transition={{ duration: 1, ease: "easeOut" }} />
      </div>
      {description && <p className="text-xs text-muted-foreground text-center">{description}</p>}
    </div>
  );
}
