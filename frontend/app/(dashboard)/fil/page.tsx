"use client";

import { useEffect, useState } from "react";
import { Dumbbell, Newspaper, Sparkles } from "lucide-react";
import { CompetenceCard } from "@/components/fil/competence-card";
import { PublicationCard } from "@/components/fil/publication-card";
import { PublicationComposer } from "@/components/fil/publication-composer";
import { useAuth } from "@/contexts/auth-context";
import { getFilActualite, getFluxCompetences } from "@/lib/api";
import type { FluxCompetence, Publication, TypeReaction } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { EmptyState } from "@/components/ui/empty-state";

type Onglet = "actualite" | "competences";

export default function FilPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [onglet, setOnglet] = useState<Onglet>("actualite");
  const [publications, setPublications] = useState<Publication[]>([]);
  const [competences, setCompetences] = useState<FluxCompetence[]>([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([getFilActualite(), getFluxCompetences()])
      .then(([pubs, comps]) => {
        setPublications(pubs);
        setCompetences(comps);
      })
      .catch(() => {})
      .finally(() => setChargement(false));
  }, [user]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/connexion");
    }
  }, [authLoading, user, router]);

  if (authLoading || chargement) {
    return (
      <div className="flex items-center justify-center py-32">
        <span className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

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
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Fil d'actualité de la communauté</h1>
        <p className="text-muted mt-1">
          Partagez votre actualité, réagissez et découvrez des compétences.
        </p>
      </div>

      <div className="flex gap-2">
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
        <div className="space-y-4">
          <PublicationComposer onPublie={publier} />
          {publications.length === 0 ? (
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
        <div className="space-y-3">
          {competences.length === 0 ? (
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
  );
}