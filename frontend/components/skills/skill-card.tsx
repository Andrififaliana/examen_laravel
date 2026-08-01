import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { BadgeNiveau, BadgeType } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Rating } from "@/components/ui/rating";
import type { Competence, User } from "@/lib/types";
import { formatDate, nomComplet } from "@/lib/utils";

interface SkillCardProps {
  competence: Competence;
  expert: User;
  categorieNom?: string;
}

export function SkillCard({ competence, expert, categorieNom }: SkillCardProps) {
  return (
    <Card hover className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <Link
          href={`/profil/${expert.id}`}
          className="flex items-center gap-3 min-w-0 group"
        >
          <Avatar nom={expert.nom} prenom={expert.prenom} id={expert.id} photo={expert.photo} size="md" />
          <div className="min-w-0">
            <p className="text-sm font-bold text-text group-hover:text-accent transition-colors truncate">
              {nomComplet(expert)}
            </p>
            <div className="flex items-center gap-1 text-xs text-muted mt-0.5">
              {expert.localisation && (
                <>
                  <MapPin className="size-3" />
                  <span className="truncate">{expert.localisation}</span>
                </>
              )}
            </div>
          </div>
        </Link>
        {categorieNom && (
          <span className="text-xs text-muted bg-soft rounded-full px-2.5 py-1 shrink-0">
            {categorieNom}
          </span>
        )}
      </div>

      <div>
        <h3 className="font-display text-lg font-bold text-text">{competence.nom}</h3>
        <div className="flex flex-wrap gap-2 mt-2">
          <BadgeType type={competence.type} />
          <BadgeNiveau niveau={competence.niveau} />
        </div>
        <p className="text-sm text-muted mt-2.5 leading-relaxed line-clamp-2">
          {competence.description}
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-border/60 pt-3.5 mt-auto">
        <Rating note={expert.noteMoyenne} nbAvis={expert.nbAvis} size="sm" />
        <span className="text-xs text-muted">{formatDate(competence.creeLe)}</span>
      </div>

      <Link
        href={`/profil/${expert.id}`}
        className="btn-outline w-full justify-center inline-flex items-center gap-2 text-sm"
      >
        Voir le profil
        <ArrowRight className="size-4" />
      </Link>
    </Card>
  );
}
