"use client";

import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AdminGuard } from "@/components/admin/admin-guard";
import { AdminNav } from "@/components/admin/admin-nav";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/input";
import { getEchanges, getUtilisateurs } from "@/lib/api";
import { MODES_ECHANGE, MODES_ICONES, STATUT_ECHANGE_LABELS } from "@/lib/constants";
import type { Echange, StatutEchange, User } from "@/lib/types";
import { formatDate, nomComplet } from "@/lib/utils";

const toneStatut: Record<StatutEchange, "primary" | "muted" | "accent"> = {
  en_attente: "accent",
  accepte: "primary",
  planifie: "primary",
  en_cours: "primary",
  termine: "primary",
  annule: "muted",
};

export default function AdminEchangesPage() {
  const [echanges, setEchanges] = useState<Echange[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [statutFiltre, setStatutFiltre] = useState<"" | StatutEchange>("");
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    Promise.all([getEchanges(), getUtilisateurs()])
      .then(([e, u]) => {
        setEchanges(e);
        setUsers(u);
      })
      .finally(() => setChargement(false));
  }, []);

  const filtres = useMemo(
    () => (statutFiltre ? echanges.filter((e) => e.statut === statutFiltre) : echanges),
    [echanges, statutFiltre]
  );

  const utilisateur = (id: number) => users.find((u) => u.id === id);

  if (chargement) {
    return (
      <div className="flex items-center justify-center py-32">
        <span className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <AdminGuard>
      <div className="space-y-6 animate-fade-in">
        <div>
        <h1 className="page-title">Suivi des échanges</h1>
        <p className="text-muted mt-1">
          Supervisez l'ensemble des échanges de la plateforme.
        </p>
      </div>

      <AdminNav />

      <Select
        value={statutFiltre}
        onChange={(e) => setStatutFiltre(e.target.value as "" | StatutEchange)}
        className="w-full sm:w-56"
        aria-label="Filtrer par statut"
      >
        <option value="">Tous les statuts</option>
        {(Object.keys(STATUT_ECHANGE_LABELS) as StatutEchange[]).map((s) => (
          <option key={s} value={s}>
            {STATUT_ECHANGE_LABELS[s]}
          </option>
        ))}
      </Select>

      {filtres.length === 0 ? (
        <Card>
          <EmptyState
            icon={CalendarCheck}
            title="Aucun échange"
            description="Aucun échange ne correspond à ce filtre."
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {filtres.map((e) => {
            const demandeur = utilisateur(e.demandeurId);
            const expert = utilisateur(e.expertId);
            const ModeIcone = MODES_ICONES[e.mode];
            return (
              <Card key={e.id} className="flex flex-col lg:flex-row lg:items-center gap-4 p-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="flex -space-x-2">
                    {demandeur && (
                      <Avatar nom={demandeur.nom} prenom={demandeur.prenom} id={demandeur.id} size="md" className="ring-2 ring-bg-light" />
                    )}
                    {expert && (
                      <Avatar nom={expert.nom} prenom={expert.prenom} id={expert.id} size="md" className="ring-2 ring-bg-light" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-text truncate">
                      {demandeur ? nomComplet(demandeur) : "—"} ↔ {expert ? nomComplet(expert) : "—"}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted mt-0.5">
                      <span>{formatDate(e.date)} · {e.heure}</span>
                      <span className="inline-flex items-center gap-1">
                        <ModeIcone className="size-3" />
                        {MODES_ECHANGE.find((m) => m.value === e.mode)?.label}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={toneStatut[e.statut]}>{STATUT_ECHANGE_LABELS[e.statut]}</Badge>
                  <Link
                    href={`/echanges/${e.id}`}
                    className="text-xs font-semibold text-accent hover:text-accent transition-colors"
                  >
                    Détails →
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
      </div>
    </AdminGuard>
  );
}
