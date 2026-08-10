"use client";

import { useEffect, useState } from "react";
import { Dumbbell, Newspaper, Sparkles } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { Footer } from "@/components/layout/footer";
import { CompetenceCard } from "@/components/fil/competence-card";
import { PublicationCard } from "@/components/fil/publication-card";
import { PublicationComposer } from "@/components/fil/publication-composer";
import { EmptyState } from "@/components/ui/empty-state";
import { getFilActualite, getFluxCompetences } from "@/lib/api";
import type { FluxCompetence, Publication, TypeReaction } from "@/lib/types";
import { cn } from "@/lib/utils";

type Onglet = "actualite" | "competences";

export default function FilPage() {
  const [onglet, setOnglet] = useState<Onglet>("actualite");
  const [publications, setPublications] = useState<Publication[]>([]);
  const [competences, setCompetences] = useState<FluxCompetence[]>([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    Promise.all([getFilActualite(), getFluxCompetences()])
      .then(([pubs, comps]) => {
        setPublications(pubs);
        setCompetences(comps);
      })
      .catch(() => {})
      .finally(() => setChargement(false));
  }, []);

  function publier(p: Publication) {
    setPublications((prev) => [p, ...prev]);
  }

  function supprimer(id: number) {
    setPublications((prev) => prev.filter((p) => p.id !== id));
  }

  function mettreAJourReaction(
    publicationId: number,
    resultat: {
      reactionEncourage: number;
      reactionAdore: number;
      maReaction: TypeReaction | null;
    }
  ) {
    setPublications((prev) =>
      prev.map((p) =>
        p.id === publicationId
          ? {
              ...p,
              reactionEncourage: resultat.reactionEncourage,
              reactionAdore: resultat.reactionAdore,
              maReaction: resultat.maReaction,
            }
          : p
      )
    );
  }

  function mettreAJourNbCommentaires(publicationId: number, delta: number) {
    setPublications((prev) =>
      prev.map((p) =>
        p.id === publicationId ? { ...p, nbCommentaires: p.nbCommentaires + delta } : p
      )
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-bg-light">
      <PublicHeader />
      <main className="flex-1 container-custom py-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="font-display text-2xl font-bold text-text">Fil de la communauté</h1>
          <p className="text-sm text-muted mt-1">
            Partagez votre actualité, réagissez et découvrez des compétences.
          </p>

          <div className="flex gap-2 mt-6">
            <button
              onClick={() => setOnglet("actualite")}
              className={cn(
                "inline-flex items-center gap-2 cursor-pointer transition-all duration-200",
                onglet === "actualite" ? "btn-primary" : "btn-outline"
              )}
            >
              <Newspaper className="size-4" /> Actualité
            </button>
            <button
              onClick={() => setOnglet("competences")}
              className={cn(
                "inline-flex items-center gap-2 cursor-pointer transition-all duration-200",
                onglet === "competences" ? "btn-primary" : "btn-outline"
              )}
            >
              <Dumbbell className="size-4" /> Compétences
            </button>
          </div>

          {onglet === "actualite" ? (
            <div className="mt-6 space-y-4">
              <PublicationComposer onPublie={publier} />
              {chargement ? (
                <p className="text-center text-sm text-muted py-8">Chargement du fil…</p>
              ) : publications.length === 0 ? (
                <EmptyState
                  icon={Sparkles}
                  title="Aucune publication"
                  description="Soyez le premier à publier sur le fil d'actualité !"
                />
              ) : (
                publications.map((p) => (
                  <PublicationCard
                    key={p.id}
                    publication={p}
                    onSupprime={supprimer}
                    onReactionChange={mettreAJourReaction}
                    onCommente={mettreAJourNbCommentaires}
                  />
                ))
              )}
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {chargement ? (
                <p className="text-center text-sm text-muted py-8">Chargement des compétences…</p>
              ) : competences.length === 0 ? (
                <EmptyState
                  icon={Dumbbell}
                  title="Aucune compétence"
                  description="Les compétences publiées par la communauté apparaîtront ici."
                />
              ) : (
                competences.map((c) => <CompetenceCard key={c.id} competence={c} />)
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}