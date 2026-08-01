"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus, Target } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { getBesoins } from "@/lib/api";
import { STATUT_BESOIN_LABELS } from "@/lib/constants";
import { useAuth } from "@/contexts/auth-context";
import type { Besoin } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const toneStatut: Record<Besoin["statut"], "accent" | "primary" | "muted"> = {
  en_attente: "accent",
  en_cours: "primary",
  satisfait: "primary",
  annule: "muted",
};

export default function BesoinsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [besoins, setBesoins] = useState<Besoin[]>([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    if (!user) return;
    getBesoins()
      .then((b) => setBesoins(b.filter((x) => x.userId === user.id)))
      .finally(() => setChargement(false));
  }, [user]);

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Mes besoins d'apprentissage</h1>
          <p className="text-muted mt-1">
            Suivez vos objectifs et le niveau que vous visez.
          </p>
        </div>
        <Link href="/explorer" className="btn-accent inline-flex items-center gap-2">
          <Plus className="size-4" />
          Trouver un expert
        </Link>
      </div>

      {besoins.length === 0 ? (
        <Card>
          <EmptyState
            icon={Target}
            title="Aucun besoin"
            description="Créez un besoin d'apprentissage pour définir vos objectifs et trouver l'expert idéal."
            action={
              <Link href="/explorer" className="btn-primary inline-flex items-center gap-2">
                Explorer les compétences <ArrowRight className="size-4" />
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {besoins.map((b) => (
            <Card key={b.id} hover>
              <CardHeader
                title={b.competenceNom}
                subtitle={`Créé le ${formatDate(b.creeLe)}`}
                action={<Badge tone={toneStatut[b.statut]}>{STATUT_BESOIN_LABELS[b.statut]}</Badge>}
              />
              <p className="text-sm text-muted leading-relaxed">{b.objectif}</p>
              <div className="mt-4 flex items-center gap-3 text-sm">
                <span className="px-3 py-1.5 rounded-full bg-soft text-muted font-medium">
                  Actuel : {b.niveauActuel}
                </span>
                <ArrowRight className="size-4 text-accent" />
                <span className="px-3 py-1.5 rounded-full bg-accent/10 text-accent font-semibold">
                  Visé : {b.niveauSouhaite}
                </span>
              </div>
              {b.statut === "en_attente" && (
                <div className="mt-4 pt-4 border-t border-border/60">
                  <Link
                    href="/explorer"
                    className="text-sm font-semibold text-accent hover:text-accent inline-flex items-center gap-1 transition-colors"
                  >
                    Trouver un expert pour ce besoin <ArrowRight className="size-4" />
                  </Link>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
