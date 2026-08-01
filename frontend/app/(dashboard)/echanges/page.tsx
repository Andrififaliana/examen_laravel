"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { getEchanges } from "@/lib/api";
import { MODES_ECHANGE, MODES_ICONES, STATUT_ECHANGE_LABELS } from "@/lib/constants";
import { useAuth } from "@/contexts/auth-context";
import type { Echange, StatutEchange } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

type Onglet = "tous" | StatutEchange;

const ONGLETS: { valeur: Onglet; label: string }[] = [
  { valeur: "tous", label: "Tous" },
  { valeur: "en_attente", label: "En attente" },
  { valeur: "planifie", label: "Planifiés" },
  { valeur: "en_cours", label: "En cours" },
  { valeur: "termine", label: "Terminés" },
  { valeur: "annule", label: "Annulés" },
];

export default function EchangesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [echanges, setEchanges] = useState<Echange[]>([]);
  const [onglet, setOnglet] = useState<Onglet>("tous");
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    if (!user) return;
    getEchanges()
      .then((e) =>
        setEchanges(
          e.filter(
            (x) => x.demandeurId === user.id || x.expertId === user.id
          )
        )
      )
      .finally(() => setChargement(false));
  }, [user]);

  const filtres = useMemo(
    () => (onglet === "tous" ? echanges : echanges.filter((e) => e.statut === onglet)),
    [echanges, onglet]
  );

  const autreParticipant = (e: Echange) => ({
    id: e.demandeurId === user?.id ? e.expertId : e.demandeurId,
    nom: "Utilisateur",
    prenom: "",
    photo: null,
  });

  // Garde-fou : utilisateur non authentifié → redirection (pas de spinner infini).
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

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Mes échanges</h1>
        <p className="text-muted mt-1">
          Suivez vos sessions d'apprentissage et d'enseignement.
        </p>
      </div>

      {/* Onglets */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {ONGLETS.map((o) => (
          <button
            key={o.valeur}
            onClick={() => setOnglet(o.valeur)}
            className={cn(
              "px-4 py-2 rounded-btn text-sm font-semibold transition-all whitespace-nowrap cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
              onglet === o.valeur
                ? "bg-card text-text shadow-card"
                : "text-muted bg-soft hover:bg-surface hover:text-text"
            )}
          >
            {o.label}
            {o.valeur !== "tous" && (
              <span className="ml-1.5 text-xs opacity-70">
                {echanges.filter((e) => e.statut === o.valeur).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {filtres.length === 0 ? (
        <Card>
          <EmptyState
            icon={CalendarCheck}
            title="Aucun échange"
            description={
              onglet === "tous"
                ? "Vous n'avez pas encore d'échange. Explorez les compétences pour trouver votre prochain partenaire."
                : "Aucun échange dans cette catégorie pour le moment."
            }
            action={
              <Link href="/explorer" className="btn-primary">
                Explorer les compétences
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {filtres.map((e) => {
            const autre = autreParticipant(e);
            const ModeIcone = MODES_ICONES[e.mode];
            return (
              <Link
                key={e.id}
                href={`/echanges/${e.id}`}
                className="card-hover p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <Avatar nom={autre.nom} prenom={autre.prenom} id={autre.id} photo={autre.photo} size="lg" />
                  <div className="min-w-0">
                    <p className="font-display font-bold text-text truncate">
                      {autre.nom} {autre.prenom}
                    </p>
                    <p className="text-xs text-muted mt-0.5 truncate">
                      {formatDate(e.date)} · {e.heure}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="inline-flex items-center gap-1 text-xs text-muted">
                        <ModeIcone className="size-3.5" />
                        {MODES_ECHANGE.find((m) => m.value === e.mode)?.label}
                      </span>
                      <span className="text-xs text-accent font-semibold">
                        #{e.id}
                      </span>
                    </div>
                  </div>
                </div>
                <Badge tone={e.statut === "termine" || e.statut === "en_cours" ? "primary" : e.statut === "annule" ? "muted" : "primary"}>
                  {STATUT_ECHANGE_LABELS[e.statut]}
                </Badge>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
