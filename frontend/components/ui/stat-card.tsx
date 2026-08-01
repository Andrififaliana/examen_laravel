import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  sub?: string;
  tone?: "primary" | "accent" | "success";
  className?: string;
}

const tones = {
  primary: "bg-primary/5 text-primary",
  accent: "bg-accent/10 text-accent",
  success: "bg-emerald-500/10 text-emerald-600",
};

export function StatCard({ icon: Icon, label, value, sub, tone = "primary", className }: StatCardProps) {
  return (
    <div className={cn("card p-5 flex items-center gap-4", className)}>
      <div className={cn("size-12 rounded-xl flex items-center justify-center shrink-0", tones[tone])}>
        <Icon className="size-6" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted uppercase tracking-wide">{label}</p>
        <p className="font-display text-2xl font-extrabold text-text leading-tight">{value}</p>
        {sub && <p className="text-xs text-muted truncate">{sub}</p>}
      </div>
    </div>
  );
}
