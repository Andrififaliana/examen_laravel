"use client";

import Link from "next/link";
import { CalendarCheck, Phone, Users, Video } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { getEchanges } from "@/lib/api";
import { MODES_ECHANGE, STATUT_ECHANGE_LABELS } from "@/lib/constants";
import { UTILISATEUR_DEMO_ID, usersMock } from "@/lib/mock-data";
import type { Echange, StatutEchange } from "@/lib/types";
import { cn, formatDate, nomComplet } from "@/lib/utils";

type Onglet = "tous" | StatutEchange;

const ONGLETS: { valeur: Onglet; label: string }[] = [
  { valeur: "tous", label: "Tous" },
  { valeur: "en_attente", label: "En attente" },
  { valeur: "planifie", label: "Planifiés" },
  { valeur: "en_cours", label: "En cours" },
  { valeur: "termine", label: "Terminés" },
  { valeur: "annule", label: "Annulés" },
];

const modeIcone = { presentiel: Users, visioconference: Video, telephone: Phone };

export default function EchangesPage() {
  const [echanges, setEchanges] = useState<Echange[]>([]);
  const [onglet, setOnglet] = useState<Onglet>("tous");
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    getEchanges()
      .then((e) =>
        setEchanges(
          e.filter(
            (x) => x.demandeurId === UTILISATEUR_DEMO_ID || x.expertId === UTILISATEUR_DEMO_ID
          )
        )
      )
      .finally(() => setChargement(false));
  }, []);

  const filtres = useMemo(
    () => (onglet === "tous" ? echanges : echanges.filter((e) => e.statut === onglet)),
    [echanges, onglet]
  );

  const autreParticipant = (e: Echange) =>
    usersMock.find((u) => u.id !== UTILISATEUR_DEMO_ID && (u.id === e.expertId || u.id === e.demandeurId)) ??
    usersMock[0];

  if (chargement) {
    return (
      <div className="flex items-center justify-center py-32">
        <span className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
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
              "px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer",
              onglet === o.valeur
                ? "bg-primary text-white shadow-primary"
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
              <Link href="/recherche" className="btn-primary">
                Explorer les compétences
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {filtres.map((e) => {
            const autre = autreParticipant(e);
            const ModeIcone = modeIcone[e.mode];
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
                      {nomComplet(autre)}
                    </p>
                    <p className="text-xs text-muted mt-0.5 truncate">
                      {formatDate(e.date)} · {e.heure}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="inline-flex items-center gap-1 text-xs text-muted">
                        <ModeIcone className="size-3.5" />
                        {MODES_ECHANGE.find((m) => m.value === e.mode)?.label}
                      </span>
                      <span className="text-xs text-primary font-semibold">
                        #{e.id}
                      </span>
                    </div>
                  </div>
                </div>
                <Badge tone={e.statut === "termine" || e.statut === "en_cours" ? "success" : e.statut === "annule" ? "danger" : "primary"}>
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
