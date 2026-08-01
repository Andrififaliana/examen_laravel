import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type BadgeTone = "neutral" | "accent" | "primary" | "success" | "danger" | "muted";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-primary/10 text-primary",
  accent: "bg-accent/15 text-accent",
  primary: "bg-primary/15 text-primary",
  success: "bg-emerald-500/15 text-emerald-600",
  danger: "bg-accent/15 text-accent",
  muted: "bg-surface text-muted",
};

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function Badge({ children, tone = "neutral", className }: BadgeProps) {
  return (
    <span className={cn("badge", tones[tone], className)}>{children}</span>
  );
}

/** Badge de niveau de compétence */
export function BadgeNiveau({ niveau }: { niveau: string }) {
  const tone: BadgeTone =
    niveau === "Expert" ? "success" : niveau === "Intermédiaire" ? "accent" : "muted";
  return <Badge tone={tone}>{niveau}</Badge>;
}

/** Badge du type de compétence (offre / demande) */
export function BadgeType({ type }: { type: "offre" | "demande" }) {
  return type === "offre" ? (
    <Badge tone="primary">Je peux enseigner</Badge>
  ) : (
    <Badge tone="accent">Je souhaite apprendre</Badge>
  );
}

const statutEchangeTones: Record<string, BadgeTone> = {
  en_attente: "accent",
  accepte: "primary",
  planifie: "primary",
  en_cours: "success",
  termine: "success",
  annule: "danger",
  refusee: "danger",
  reprogrammee: "accent",
  satisfait: "success",
};

export function BadgeStatut({ statut, label }: { statut: string; label: string }) {
  return <Badge tone={statutEchangeTones[statut] ?? "muted"}>{label}</Badge>;
}
