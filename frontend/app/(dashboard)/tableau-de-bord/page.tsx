"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  FolderKanban,
  MessageSquare,
  Plus,
  Star,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { BadgeNiveau, BadgeStatut } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { Rating } from "@/components/ui/rating";
import { StatCard } from "@/components/ui/stat-card";
import { getCompetencesUtilisateur, getEchanges, getNotifications } from "@/lib/api";
import {
  STATUT_ECHANGE_LABELS,
  TYPE_COMPETENCE_LABELS,
} from "@/lib/constants";
import {
  UTILISATEUR_DEMO_ID,
  usersMock,
} from "@/lib/mock-data";
import type { Competence, Echange, Notification, User } from "@/lib/types";
import { formatDate, formatNote, nomComplet, tempsRelatif } from "@/lib/utils";

export default function TableauDeBordPage() {
  const [user, setUser] = useState<User | null>(null);
  const [competences, setCompetences] = useState<Competence[]>([]);
  const [echanges, setEchanges] = useState<Echange[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem("user");
    let utilisateur: User | undefined;
    if (raw) {
      try {
        utilisateur = JSON.parse(raw) as User;
      } catch {
        /* données corrompues : on retombe sur l'utilisateur démo */
      }
    }
    utilisateur ??= usersMock.find((u) => u.id === UTILISATEUR_DEMO_ID)!;
    // Hydratation depuis le stockage local : lecture uniquement côté client.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUser(utilisateur);

    Promise.all([
      getCompetencesUtilisateur(utilisateur.id),
      getEchanges(),
      getNotifications(),
    ])
      .then(([c, e, n]) => {
        // En mode démo, on filtre les échanges de l'utilisateur connecté ;
        // avec Laravel, la route /echanges ne renverra que les siens.
        setEchanges(e.filter((x) => x.demandeurId === utilisateur.id || x.expertId === utilisateur.id));
        setCompetences(c);
        setNotifications(n);
      })
      .finally(() => setChargement(false));
  }, []);

  if (chargement || !user) {
    return (
      <div className="flex items-center justify-center py-32">
        <span className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const nbOffres = competences.filter((c) => c.type === "offre").length;
  const nbDemandes = competences.filter((c) => c.type === "demande").length;
  const echangesAVenir = echanges.filter((e) =>
    ["en_attente", "accepte", "planifie"].includes(e.statut)
  );

  return (
    <div className="space-y-10 animate-fade-in">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Tableau de bord</h1>
        </div>
        <Link href="/competences/nouvelle" className="btn-accent inline-flex items-center gap-2">
          <Plus className="size-4" />
          Nouvelle compétence
        </Link>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-8">
        <StatCard
          icon={FolderKanban}
          label="Compétences"
          value={competences.length}
          sub={`${nbOffres} offres · ${nbDemandes} demandes`}
        />
        <StatCard
          icon={CalendarCheck}
          label="Échanges"
          value={echanges.length}
          sub={`${echangesAVenir.length} à venir`}
        />
        <StatCard
          icon={Star}
          label="Note moyenne"
          value={formatNote(user.noteMoyenne)}
          sub={`${user.nbAvis} avis reçus`}
        />
        <StatCard
          icon={TrendingUp}
          label="Terminés"
          value={user.nbEchanges}
          sub={`Membre depuis ${new Date(user.creeLe).getFullYear()}`}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Colonne principale */}
        <div className="lg:col-span-2 space-y-6">
          {/* Prochains échanges */}
          <Card>
            <CardHeader
              title="Échanges à venir"
              action={
                <Link href="/echanges" className="text-sm font-semibold text-muted hover:text-text inline-flex items-center gap-1 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent/60 rounded-lg">
                  Tout voir <ArrowRight className="size-4" />
                </Link>
              }
            />
            <div className="space-y-1">
              {echangesAVenir.length === 0 ? (
                <p className="text-sm text-muted py-6 text-center">
                  Aucun échange planifié.
                </p>
              ) : (
                echangesAVenir.map((e) => {
                  const expert = usersMock.find((u) => u.id === e.expertId)!;
                  return (
                    <Link
                      key={e.id}
                      href={`/echanges/${e.id}`}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-soft transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                    >
                      <Avatar nom={expert.nom} prenom={expert.prenom} id={expert.id} size="md" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-text truncate">
                          {nomComplet(expert)}
                        </p>
                        <p className="text-xs text-muted truncate">
                          {formatDate(e.date)} · {e.heure}
                        </p>
                      </div>
                      <BadgeStatut statut={e.statut} label={STATUT_ECHANGE_LABELS[e.statut]} />
                    </Link>
                  );
                })
              )}
            </div>
          </Card>

          {/* Compétences */}
          <Card>
            <CardHeader
              title="Mes compétences"
              action={
                <Link href="/competences" className="text-sm font-semibold text-muted hover:text-text inline-flex items-center gap-1 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent/60 rounded-lg">
                  Gérer <ArrowRight className="size-4" />
                </Link>
              }
            />
            <div className="space-y-1">
              {competences.slice(0, 4).map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-3 p-3 rounded-xl hover:bg-soft transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-text truncate">{c.nom}</p>
                    <p className="text-xs text-muted">{TYPE_COMPETENCE_LABELS[c.type]}</p>
                  </div>
                  <BadgeNiveau niveau={c.niveau} />
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Colonne latérale */}
        <div className="space-y-6">
          {/* Profil */}
          <Card>
            <div className="flex items-center gap-3">
              <Avatar
                nom={user.nom}
                prenom={user.prenom}
                id={user.id}
                photo={user.photo}
                size="lg"
              />
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-text truncate">{nomComplet(user)}</p>
                <p className="text-xs text-muted truncate">{user.localisation ?? "Localisation non renseignée"}</p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-border/60">
              <Rating note={user.noteMoyenne} nbAvis={user.nbAvis} />
            </div>
            <div className="mt-3 pt-3 border-t border-border/60">
              <div className="flex flex-wrap gap-1.5">
                {user.centresInteret.map((c) => (
                  <span key={c} className="px-2 py-0.5 rounded-full bg-soft text-xs text-muted font-medium">
                    {c}
                  </span>
                ))}
              </div>
            </div>
            <Link
              href="/profil"
              className="mt-3 block text-center text-xs font-semibold text-muted hover:text-text transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent/60 rounded-lg py-1"
            >
              Modifier le profil
            </Link>
          </Card>

          {/* Notifications */}
          <Card>
            <CardHeader
              title="Notifications"
              action={
                <Link href="/notifications" className="text-sm font-semibold text-muted hover:text-text inline-flex items-center gap-1 transition-colors">
                  Tout voir <ArrowRight className="size-4" />
                </Link>
              }
            />
            <div className="space-y-3">
              {notifications.slice(0, 3).map((n) => (
                <div key={n.id} className="flex gap-3">
                  <MessageSquare className="size-4 text-muted shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-sm text-text leading-snug">{n.message}</p>
                    <p className="text-xs text-muted mt-0.5">{tempsRelatif(n.creeLe)}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* CTA */}
          <Card className="border-dashed">
            <p className="text-sm font-semibold text-text">
              Un objectif d&apos;apprentissage ?
            </p>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              Créez un besoin et trouvez l&apos;expert qui vous fera progresser.
            </p>
            <Link
              href="/besoins"
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-text transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent/60 rounded-lg"
            >
              Créer un besoin <ArrowRight className="size-4" />
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
