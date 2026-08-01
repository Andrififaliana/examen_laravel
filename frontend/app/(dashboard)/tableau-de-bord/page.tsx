"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  FolderKanban,
  Hand,
  MessageSquare,
  Plus,
  Star,
  Target,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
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
  const nomUtilisateur = `${user.prenom} ${user.nom}`;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            Bonjour {user.prenom} <Hand className="size-7 inline" />
          </h1>
          <p className="text-muted mt-1">
            Voici un aperçu de votre activité sur Zarao.
          </p>
        </div>
        <Link href="/competences/nouvelle" className="btn-accent inline-flex items-center gap-2">
          <Plus className="size-4" />
          Publier une compétence
        </Link>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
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
          tone="accent"
        />
        <StatCard
          icon={Star}
          label="Note moyenne"
          value={formatNote(user.noteMoyenne)}
          sub={`${user.nbAvis} avis reçus`}
          tone="success"
        />
        <StatCard
          icon={TrendingUp}
          label="Échanges terminés"
          value={user.nbEchanges}
          sub={`Membre depuis ${new Date(user.creeLe).getFullYear()}`}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Colonne principale : prochains échanges + compétences */}
        <div className="lg:col-span-2 space-y-6">
          {/* Prochains échanges */}
          <Card>
            <CardHeader
              title="Prochains échanges"
              subtitle="Vos sessions à venir et en cours"
              action={
                <Link href="/echanges" className="text-sm font-semibold text-primary hover:text-accent inline-flex items-center gap-1">
                  Tout voir <ArrowRight className="size-4" />
                </Link>
              }
            />
            <div className="space-y-3">
              {echangesAVenir.length === 0 ? (
                <p className="text-sm text-muted py-4 text-center">
                  Aucun échange planifié pour le moment.
                </p>
              ) : (
                echangesAVenir.map((e) => {
                  const expert = usersMock.find((u) => u.id === e.expertId)!;
                  return (
                    <Link
                      key={e.id}
                      href={`/echanges/${e.id}`}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-soft transition-colors"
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
                      <Badge tone="primary">{STATUT_ECHANGE_LABELS[e.statut]}</Badge>
                    </Link>
                  );
                })
              )}
            </div>
          </Card>

          {/* Mes compétences */}
          <Card>
            <CardHeader
              title="Mes compétences"
              subtitle="Ce que vous enseignez et apprenez"
              action={
                <Link href="/competences" className="text-sm font-semibold text-primary hover:text-accent inline-flex items-center gap-1">
                  Gérer <ArrowRight className="size-4" />
                </Link>
              }
            />
            <div className="grid sm:grid-cols-2 gap-3">
              {competences.slice(0, 4).map((c) => (
                <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl border border-border/60 bg-bg-light">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-text truncate">{c.nom}</p>
                    <p className="text-xs text-muted">{TYPE_COMPETENCE_LABELS[c.type]}</p>
                  </div>
                  <Badge tone={c.type === "offre" ? "primary" : "accent"}>{c.niveau}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Colonne latérale : notifications + profil */}
        <div className="space-y-6">
          {/* Carte profil */}
          <Card className="bg-primary text-white border-0">
            <div className="flex items-center gap-4">
              <Avatar
                nom={user.nom}
                prenom={user.prenom}
                id={user.id}
                photo={user.photo}
                size="lg"
              />
              <div>
                <p className="font-display text-lg font-bold">{nomUtilisateur}</p>
                <p className="text-sm text-slate-300">{user.localisation ?? "Localisation non renseignée"}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <Rating note={user.noteMoyenne} nbAvis={user.nbAvis} />
              <Link
                href="/profil"
                className="text-xs font-bold text-accent hover:underline"
              >
                Modifier
              </Link>
            </div>
            <div className="mt-4 pt-4 border-t border-white/10">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Centres d'intérêt
              </p>
              <div className="flex flex-wrap gap-1.5">
                {user.centresInteret.map((c) => (
                  <span key={c} className="px-2.5 py-1 rounded-full bg-white/10 text-xs font-medium">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </Card>

          {/* Notifications récentes */}
          <Card>
            <CardHeader
              title="Notifications"
              action={
                <Link href="/notifications" className="text-sm font-semibold text-primary hover:text-accent inline-flex items-center gap-1">
                  Tout voir <ArrowRight className="size-4" />
                </Link>
              }
            />
            <div className="space-y-3">
              {notifications.slice(0, 3).map((n) => (
                <div key={n.id} className="flex gap-3">
                  <div className="size-8 rounded-lg bg-accent/10 text-accent flex items-center justify-center shrink-0 mt-0.5">
                    <MessageSquare className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-text leading-snug">{n.message}</p>
                    <p className="text-xs text-muted mt-0.5">{tempsRelatif(n.creeLe)}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* CTA besoin */}
          <Card className="border-dashed border-2 border-primary/20 bg-primary/5">
            <div className="flex items-start gap-3">
              <div className="size-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center shrink-0">
                <Target className="size-5" />
              </div>
              <div>
                <p className="font-display text-sm font-bold text-text">
                  Un objectif d'apprentissage ?
                </p>
                <p className="text-xs text-muted mt-1 leading-relaxed">
                  Créez un besoin et trouvez l'expert qui vous fera progresser.
                </p>
                <Link
                  href="/besoins"
                  className="btn-outline mt-3 inline-flex items-center gap-2 px-3.5 py-2 text-sm rounded-lg font-semibold"
                >
                  Créer un besoin
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
