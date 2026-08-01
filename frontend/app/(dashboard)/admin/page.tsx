"use client";

import { AdminGuard } from "@/components/admin/admin-guard";
import { AdminNav } from "@/components/admin/admin-nav";
import {
  Award,
  BookOpen,
  FolderKanban,
  Star,
  TrendingUp,
  Users,
  CalendarCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { getStatsPlateforme } from "@/lib/api";
import { STATUT_ECHANGE_LABELS } from "@/lib/constants";
import type { StatsPlateforme, StatutEchange } from "@/lib/types";
import { formatNote } from "@/lib/utils";

const toneBar: Record<StatutEchange, string> = {
  en_attente: "bg-accent",
  accepte: "bg-card/60",
  planifie: "bg-card",
  en_cours: "bg-card/40",
  termine: "bg-card",
  annule: "bg-border",
};

export default function AdminPage() {
  const [stats, setStats] = useState<StatsPlateforme | null>(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    getStatsPlateforme()
      .then(setStats)
      .finally(() => setChargement(false));
  }, []);

  if (chargement || !stats) {
    return (
      <div className="flex items-center justify-center py-32">
        <span className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  const tauxTermines = Math.round(
    (stats.nbEchangesTermines / Math.max(stats.nbEchanges, 1)) * 100
  );
  const maxCategorie = Math.max(...stats.categoriesPopulaires.map((c) => c.count), 1);
  const maxStatut = Math.max(...stats.echangesParStatut.map((s) => s.count), 1);

  return (
    <AdminGuard>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="page-title">Tableau de bord admin</h1>
          <p className="text-muted mt-1">
            Vue d'ensemble de l'activité de la plateforme.
          </p>
        </div>

        <AdminNav />

        {/* Statistiques principales */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard icon={Users} label="Utilisateurs" value={stats.nbUtilisateurs} sub="membres inscrits" />
          <StatCard icon={FolderKanban} label="Compétences" value={stats.nbCompetences} sub="publiées sur la plateforme" />
          <StatCard icon={CalendarCheck} label="Échanges" value={stats.nbEchanges} sub={`${stats.nbEchangesTermines} terminés`} />
          <StatCard icon={Star} label="Note moyenne" value={formatNote(stats.noteMoyenne)} sub="sur l'ensemble des avis" />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Catégories les plus populaires */}
          <Card>
            <CardHeader
              title="Catégories les plus populaires"
              subtitle="Nombre de compétences par catégorie"
            />
            <div className="space-y-4">
              {stats.categoriesPopulaires.map((c) => (
                <div key={c.nom}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium text-text">{c.nom}</span>
                    <span className="text-muted">{c.count} compétences</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-soft overflow-hidden">
                    <div
                      className="h-full rounded-full bg-accent transition-all duration-700"
                      style={{ width: `${(c.count / maxCategorie) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Échanges par statut */}
          <Card>
            <CardHeader
              title="Échanges par statut"
              subtitle="Répartition du cycle de vie"
            />
            <div className="space-y-4">
              {stats.echangesParStatut.map((s) => (
                <div key={s.statut}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium text-text">{STATUT_ECHANGE_LABELS[s.statut]}</span>
                    <span className="text-muted">{s.count}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-soft overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${toneBar[s.statut]}`}
                      style={{ width: `${(s.count / maxStatut) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* KPI secondaires */}
        <div className="grid sm:grid-cols-3 gap-4">
          <Card className="flex items-center gap-4">
            <div className="size-12 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
              <TrendingUp className="size-6" />
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-text">{tauxTermines}%</p>
              <p className="text-xs text-muted">Taux d'échanges terminés</p>
            </div>
          </Card>
          <Card className="flex items-center gap-4">
            <div className="size-12 rounded-xl bg-soft text-text flex items-center justify-center shrink-0">
              <BookOpen className="size-6" />
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-text">{stats.nbCategories}</p>
              <p className="text-xs text-muted">Catégories actives</p>
            </div>
          </Card>
          <Card className="flex items-center gap-4">
            <div className="size-12 rounded-xl bg-soft text-text flex items-center justify-center shrink-0">
              <Award className="size-6" />
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-text">{formatNote(stats.noteMoyenne)}/5</p>
              <p className="text-xs text-muted">Satisfaction moyenne</p>
            </div>
          </Card>
        </div>
      </div>
    </AdminGuard>
  );
}
