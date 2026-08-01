import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Rating } from "@/components/ui/rating";
import type { Competence, User } from "@/lib/types";
import { nomComplet } from "@/lib/utils";

interface SkillCardProps {
  competence: Competence;
  expert: User;
  categorieNom?: string;
}

const SENS_LABEL = {
  offre: "Enseigne",
  demande: "Apprend",
} as const;

export function SkillCard({ competence, expert, categorieNom }: SkillCardProps) {
  return (
    <Link
      href={`/profil/${expert.id}`}
      className="group block h-full rounded-card outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
    >
      <Card hover className="flex h-full flex-col gap-3">
        {/* Auteur */}
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 min-w-0">
            <Avatar nom={expert.nom} prenom={expert.prenom} id={expert.id} photo={expert.photo} size="sm" />
            <span className="text-sm font-semibold text-muted truncate group-hover:text-text transition-colors">
              {nomComplet(expert)}
            </span>
          </span>
          <ArrowUpRight className="size-4 text-muted/40 group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
        </div>

        {/* Compétence */}
        <div className="flex-1">
          {categorieNom && (
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted/70">
              {categorieNom}
            </p>
          )}
          <h3 className="mt-1 font-display text-lg font-bold text-text leading-snug">
            {competence.nom}
          </h3>
          <p className="mt-1.5 text-sm text-muted leading-relaxed line-clamp-2">
            {competence.description}
          </p>
        </div>

        {/* Métadonnées minimales */}
        <div className="flex items-center justify-between gap-2 pt-3">
          <span className="text-xs text-muted">
            {SENS_LABEL[competence.type]} · {competence.niveau}
          </span>
          <Rating note={expert.noteMoyenne} size="sm" showValue={false} />
        </div>
      </Card>
    </Link>
  );
}
