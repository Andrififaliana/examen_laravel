import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type BadgeTone = "neutral" | "accent" | "primary" | "success" | "danger" | "muted";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-soft text-text",
  accent: "bg-accent/15 text-accent",
  primary: "bg-soft text-text",
  success: "bg-soft text-text",
  danger: "bg-surface text-muted",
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
    niveau === "Expert" ? "primary" : niveau === "Intermédiaire" ? "accent" : "muted";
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
  en_cours: "primary",
  termine: "primary",
  annule: "muted",
  refusee: "muted",
  reprogrammee: "accent",
  satisfait: "primary",
};

export function BadgeStatut({ statut, label }: { statut: string; label: string }) {
  return <Badge tone={statutEchangeTones[statut] ?? "muted"}>{label}</Badge>;
}
