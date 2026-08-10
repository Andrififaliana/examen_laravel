"use client";

import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { FluxCompetence } from "@/lib/types";

interface CompetenceCardProps {
  competence: FluxCompetence;
}

/** Carte d'une compétence dans le fil « compétences à rechercher ». */
export function CompetenceCard({ competence }: CompetenceCardProps) {
  const offre = competence.type === "offre";

  return (
    <article className="card p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
      <Link href={`/competences/${competence.id}`} className="shrink-0">
        <Avatar
          nom={competence.auteur.nom}
          prenom={competence.auteur.prenom}
          id={competence.auteur.id}
          photo={competence.auteur.photo}
          size="lg"
        />
      </Link>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href={`/competences/${competence.id}`}
            className="font-semibold text-text hover:text-accent transition-colors"
          >
            {competence.auteur.prenom} {competence.auteur.nom}
          </Link>
          <Badge tone={offre ? "primary" : "accent"}>
            {offre ? "Propose" : "Recherche"}
          </Badge>
          <Badge tone="muted">{competence.niveau}</Badge>
        </div>
        <h3 className="text-base font-bold text-text mt-1">
          <Link href={`/competences/${competence.id}`} className="hover:text-accent transition-colors">
            {competence.nom}
          </Link>
        </h3>
        <p className="text-xs text-muted mt-0.5">Catégorie : {competence.categorie}</p>
      </div>

      <Link
        href={`/echanges/nouveau?expert=${competence.auteur.id}`}
        className="btn-accent inline-flex items-center gap-2 shrink-0"
      >
        <CalendarCheck className="size-4" /> Demander un échange
      </Link>
    </article>
  );
}