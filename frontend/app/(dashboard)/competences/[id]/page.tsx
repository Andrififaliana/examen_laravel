"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CalendarCheck, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { BadgeType, BadgeNiveau } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Rating } from "@/components/ui/rating";
import { useAuth } from "@/contexts/auth-context";
import { getCompetence, getProfilPublic } from "@/lib/api";
import type { Competence, UserProfil } from "@/lib/types";
import { formatDate, nomComplet } from "@/lib/utils";

export default function CompetitionDetailPage() {
  const params = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [competence, setCompetence] = useState<Competence | null>(null);
  const [auteur, setAuteur] = useState<UserProfil | null>(null);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    const id = Number(params.id);
    if (!Number.isFinite(id) || id <= 0) {
      setErreur(true);
      return;
    }

    let annule = false;
    (async () => {
      try {
        const c = await getCompetence(id);
        if (annule) return;
        setCompetence(c);
        const a = await getProfilPublic(c.userId);
        if (!annule) setAuteur(a);
      } catch {
        if (!annule) setErreur(true);
      }
    })();

    return () => {
      annule = true;
    };
  }, [params.id]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/connexion");
    }
  }, [authLoading, user, router]);

  if (authLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <span className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (erreur || !competence) {
    return (
      <Card>
        <EmptyState
          icon={Sparkles}
          title="Compétence introuvable"
          description="Cette compétence n'existe pas ou a été supprimée."
          action={
            <Link href="/explorer" className="btn-outline">
              Retour à l'exploration
            </Link>
          }
        />
      </Card>
    );
  }

  const disponibles = auteur?.competences ?? [];

  return (
    <div className="space-y-6 animate-fade-in">
      <Link
        href="/competences"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-accent transition-colors"
      >
        <ArrowLeft className="size-4" /> Retour à mes compétences
      </Link>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted">
                  {competence.niveau}
                </p>
                <h1 className="page-title mt-1">{competence.nom}</h1>
              </div>
              <div className="flex gap-2 shrink-0">
                <BadgeType type={competence.type} />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              <BadgeNiveau niveau={competence.niveau} />
            </div>
            <p className="text-sm text-muted leading-relaxed mt-4">
              {competence.description || "Le membre n'a pas encore ajouté de description."}
            </p>
            {competence.disponibilite && (
              <p className="text-xs text-muted bg-soft rounded-lg px-3 py-2 mt-4 inline-flex items-center gap-1.5">
                <CalendarCheck className="size-3.5" /> Disponible : {competence.disponibilite}
              </p>
            )}
            <p className="text-xs text-muted mt-4">Publiée le {formatDate(competence.creeLe)}</p>
          </Card>
        </div>

        <div className="space-y-6">
          {auteur ? (
            <Card>
              <h2 className="font-display text-base font-bold text-text mb-4">
                À propos de l'auteur
              </h2>
              <div className="flex flex-col gap-4">
                <Avatar
                  nom={auteur.nom}
                  prenom={auteur.prenom}
                  id={auteur.id}
                  photo={auteur.photo}
                  size="xl"
                />
                <div>
                  <p className="font-display text-lg font-bold text-text">{nomComplet(auteur)}</p>
                  <Rating note={auteur.noteMoyenne} nbAvis={auteur.nbAvis} size="sm" className="mt-1" />
                  <p className="text-sm text-muted leading-relaxed mt-3">
                    {auteur.biographie || "Aucune biographie renseignée."}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted mb-2">
                    Ses compétences ({disponibles.length})
                  </p>
                  {disponibles.length === 0 ? (
                    <p className="text-xs text-muted">Aucune compétence publiée.</p>
                  ) : (
                    <ul className="flex flex-wrap gap-1.5">
                      {disponibles.slice(0, 6).map((s) => (
                        <li key={s.id}>
                          <BadgeNiveau niveau={s.niveau} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <Link
                    href={`/echanges/nouveau?expert=${auteur.id}`}
                    className="btn-primary justify-center inline-flex items-center gap-2"
                  >
                    <CalendarCheck className="size-4" /> Demander un échange
                  </Link>
                  <Link
                    href={`/profil/${auteur.id}`}
                    className="btn-outline justify-center inline-flex items-center gap-2"
                  >
                    Voir le profil public
                  </Link>
                </div>
              </div>
            </Card>
          ) : (
            <Card>
              <EmptyState
                icon={Sparkles}
                title="Auteur introuvable"
                description="Impossible de charger le profil de l'auteur."
              />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}