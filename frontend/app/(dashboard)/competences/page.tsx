"use client";

import Link from "next/link";
import { CalendarClock, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { BadgeNiveau, BadgeType } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { getCategories, getCompetencesUtilisateur, supprimerCompetence } from "@/lib/api";
import { UTILISATEUR_DEMO_ID } from "@/lib/mock-data";
import type { Categorie, Competence, User } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function CompetencesPage() {
  const [competences, setCompetences] = useState<Competence[]>([]);
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [chargement, setChargement] = useState(true);
  const [suppression, setSuppression] = useState<number | null>(null);

  const charger = useCallback(async (userId: number) => {
    const [c, cats] = await Promise.all([
      getCompetencesUtilisateur(userId),
      getCategories(),
    ]);
    setCompetences(c);
    setCategories(cats);
    setChargement(false);
  }, []);

  useEffect(() => {
    const raw = localStorage.getItem("user");
    let utilisateur: User | undefined;
    if (raw) {
      try {
        utilisateur = JSON.parse(raw) as User;
      } catch {
        /* données corrompues */
      }
    }
    const id = utilisateur?.id ?? UTILISATEUR_DEMO_ID;
    // Chargement asynchrone : les setState ont lieu après les appels API.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    charger(id);
  }, [charger]);

  async function supprimer(id: number) {
    setSuppression(id);
    try {
      await supprimerCompetence(id);
      setCompetences((prev) => prev.filter((c) => c.id !== id));
    } finally {
      setSuppression(null);
    }
  }

  const nomCategorie = (id: number) =>
    categories.find((c) => c.id === id)?.nom ?? "—";

  if (chargement) {
    return (
      <div className="flex items-center justify-center py-32">
        <span className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Mes compétences</h1>
          <p className="text-muted mt-1">
            Les compétences que vous enseignez et celles que vous souhaitez apprendre.
          </p>
        </div>
        <Link href="/competences/nouvelle" className="btn-accent inline-flex items-center gap-2">
          <Plus className="size-4" />
          Nouvelle compétence
        </Link>
      </div>

      {competences.length === 0 ? (
        <Card>
          <EmptyState
            icon={Plus}
            title="Aucune compétence publiée"
            description="Publiez votre première compétence pour commencer à partager vos savoirs ou trouver un expert."
            action={
              <Link href="/competences/nouvelle">
                <Button variant="outline">Publier une compétence</Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {competences.map((c) => (
            <Card key={c.id} hover className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-bold text-text">{c.nom}</h3>
                  <p className="text-xs text-muted mt-0.5">
                    {nomCategorie(c.categorieId)} · {formatDate(c.creeLe)}
                  </p>
                </div>
                <button
                  onClick={() => supprimer(c.id)}
                  disabled={suppression === c.id}
                  className="p-2 rounded-lg text-muted hover:text-accent hover:bg-accent/10 transition-colors cursor-pointer"
                  aria-label={`Supprimer la compétence ${c.nom}`}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                <BadgeType type={c.type} />
                <BadgeNiveau niveau={c.niveau} />
              </div>
              <p className="text-sm text-muted leading-relaxed flex-1 line-clamp-3">
                {c.description}
              </p>
              {c.disponibilite && (
                <p className="text-xs text-primary/70 bg-primary/5 rounded-lg px-3 py-1.5 inline-flex items-center gap-1">
                  <CalendarClock className="size-3.5" /> {c.disponibilite}
                </p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
