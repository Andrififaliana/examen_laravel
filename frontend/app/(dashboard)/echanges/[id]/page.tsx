"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  CalendarCheck,
  CalendarX2,
  CheckCircle2,
  Clock,
  MessageSquare,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Textarea } from "@/components/ui/input";
import { Rating, RatingInput } from "@/components/ui/rating";
import {
  changerStatutEchange,
  creerAvis,
  getAvis,
  getEchange,
  getMessages,
  getPublicationsGalerie,
} from "@/lib/api";
import {
  CYCLE_ECHANGE,
  MODES_ECHANGE,
  MODES_ICONES,
  STATUT_ECHANGE_LABELS,
} from "@/lib/constants";
import { useAuth } from "@/contexts/auth-context";
import type { Echange, PublicationGalerie } from "@/lib/types";
import { cn, formatDate, tempsRelatif } from "@/lib/utils";

export default function EchangeDetailPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = Number(params.id);

  const [echange, setEchange] = useState<Echange | null>(null);
  const [galerie, setGalerie] = useState<PublicationGalerie[]>([]);
  const [nbMessages, setNbMessages] = useState(0);
  const [chargement, setChargement] = useState(true);
  const [introuvable, setIntrouvable] = useState(false);
  const [action, setAction] = useState(false);
  // État du formulaire d'avis (spec §12)
  const [avisNote, setAvisNote] = useState(0);
  const [avisCommentaire, setAvisCommentaire] = useState("");
  const [avisEnvoye, setAvisEnvoye] = useState(false);
  const [envoiAvis, setEnvoiAvis] = useState(false);

  useEffect(() => {
    // NB : en mode démo le mock ne peut pas échouer ; si un des 4 appels
    // échouait sur le backend réel, l'échange serait considéré introuvable
    // (comportement acceptable pour la démo).
    if (!user) return;
    Promise.all([
      getEchange(id),
      getMessages(id),
      getPublicationsGalerie(id),
      getAvis(),
    ])
      .then(([e, m, g, avis]) => {
        setEchange(e);
        setNbMessages(m.length);
        setGalerie(g);
        // Un avis existe déjà pour cet échange par l'utilisateur connecté ?
        setAvisEnvoye(
          avis.some(
            (a) => a.echangeId === id && a.auteurId === user?.id
          )
        );
      })
      .catch(() => setIntrouvable(true))
      .finally(() => setChargement(false));
  }, [id, user]);

  // Ajustement d'état pendant le rendu : réinitialise les états dérivés de
  // l'id quand la navigation client change d'échange (motif recommandé React).
  // NB : Object.is (et non !==) pour que NaN (id non numérique) ne boucle pas.
  const [idPrecedent, setIdPrecedent] = useState(id);
  if (!Object.is(id, idPrecedent)) {
    setIdPrecedent(id);
    setChargement(true);
    setIntrouvable(false);
    setAvisEnvoye(false);
    setAvisNote(0);
    setAvisCommentaire("");
  }

  const changerStatut = useCallback(
    async (statut: Echange["statut"]) => {
      setAction(true);
      try {
        const maj = await changerStatutEchange(id, statut);
        setEchange(maj);
      } finally {
        setAction(false);
      }
    },
    [id]
  );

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

  // Garde-fou : échange inexistant (ex : lien direct vers un mauvais id)
  if (introuvable || !echange) {
    return (
      <div className="max-w-4xl mx-auto py-16">
        <EmptyState
          icon={CalendarX2}
          title="Échange introuvable"
          description="Cet échange n'existe pas ou a été supprimé."
        />
        <div className="flex justify-center mt-4">
          <Link href="/echanges" className="btn-primary inline-flex items-center gap-2">
            <MessageSquare className="size-4" />
            Retour à mes échanges
          </Link>
        </div>
      </div>
    );
  }

  const autre = {
    id: echange.demandeurId === user?.id ? echange.expertId : echange.demandeurId,
    nom: "Utilisateur",
    prenom: "",
    photo: null,
    noteMoyenne: 0,
  };

  const soumettreAvis = async () => {
    if (avisNote < 1 || !echange || !user) return;
    setEnvoiAvis(true);
    try {
      await creerAvis({
        auteurId: user.id,
        utilisateurNoteId: autre.id,
        echangeId: echange.id,
        note: avisNote,
        commentaire: avisCommentaire.trim(),
      });
      setAvisEnvoye(true);
    } finally {
      setEnvoiAvis(false);
    }
  };

  const ModeIcone = MODES_ICONES[echange.mode];
  const indexStatut = CYCLE_ECHANGE.indexOf(echange.statut);
  const termine = echange.statut === "termine";

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/echanges"
            className="text-sm text-muted hover:text-accent transition-colors"
          >
            ← Retour à mes échanges
          </Link>
          <h1 className="page-title mt-2">
            Échange #{echange.id} avec {autre.prenom}
          </h1>
        </div>
        <Badge
          tone={
            echange.statut === "termine" || echange.statut === "en_cours"
              ? "primary"
              : echange.statut === "annule"
                ? "muted"
                : "primary"
          }
          className="text-sm px-3.5 py-1"
        >
          {STATUT_ECHANGE_LABELS[echange.statut]}
        </Badge>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Colonne principale */}
        <div className="lg:col-span-2 space-y-6">
          {/* Timeline du cycle de vie */}
          <Card>
            <CardHeader title="Cycle de vie de l'échange" />
            {echange.statut === "annule" ? (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-accent/10 text-accent">
                <CalendarX2 className="size-5 shrink-0" />
                <p className="text-sm font-medium">
                  Cet échange a été annulé et ne suivra pas le cycle de vie habituel.
                </p>
              </div>
            ) : (
              <ol className="space-y-0">
                {CYCLE_ECHANGE.map((statut, i) => {
                  const atteint = i <= indexStatut;
                  const courant = i === indexStatut;
                  return (
                    <li key={statut} className="flex gap-3 relative">
                      {i < CYCLE_ECHANGE.length - 1 && (
                        <span
                          className={cn(
                            "absolute left-[13px] top-7 bottom-0 w-0.5",
                            i < indexStatut ? "bg-card/30" : "bg-border"
                          )}
                        />
                      )}
                      <span
                        className={cn(
                          "relative z-10 size-7 rounded-full border-2 flex items-center justify-center shrink-0",
                          atteint
                             ? "border-border bg-card text-text"
                            : "border-border bg-bg-light text-muted"
                        )}
                      >
                        {i < indexStatut ? (
                          <CheckCircle2 className="size-4" />
                        ) : (
                          <span className="text-[10px] font-bold">{i + 1}</span>
                        )}
                      </span>
                      <div className="pb-5">
                        <p
                          className={cn(
                            "text-sm font-semibold",
                            courant ? "text-accent" : atteint ? "text-text" : "text-muted"
                          )}
                        >
                          {STATUT_ECHANGE_LABELS[statut]}
                        </p>
                        <p className="text-xs text-muted">
                          {atteint ? "Atteint" : "À venir"}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </Card>

          {/* Galerie */}
          <Card>
            <CardHeader
              title="Galerie de l'échange"
              subtitle="Photos et réalisations partagées par les participants"
            />
            {galerie.length === 0 ? (
              <EmptyState
                icon={CalendarCheck}
                title="Aucune publication"
                description={
                  termine
                    ? "Partagez une photo de votre réalisation pour enrichir l'échange."
                    : "La galerie se remplira pendant et après l'échange."
                }
              />
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {galerie.map((p) => (
                  <figure key={p.id} className="overflow-hidden rounded-xl border border-border/60">
                    <div className="relative aspect-video bg-soft">
                      <Image
                        src={p.imageUrl}
                        alt={p.description}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                    <figcaption className="p-3">
                      <p className="text-sm text-text">{p.description}</p>
                      <p className="text-xs text-muted mt-1">{tempsRelatif(p.publieLe)}</p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </Card>

          {/* Avis post-échange (spec §12) */}
          {termine && (
            <Card>
              <CardHeader
                title="Laisser un avis"
                subtitle="Partagez votre expérience avec votre partenaire d'échange."
              />
              {avisEnvoye ? (
                <div className="flex flex-col items-center gap-2 py-6 text-center">
                  <CheckCircle2 className="size-8 text-accent" />
                  <p className="font-semibold text-text">Merci pour votre avis !</p>
                  <p className="text-sm text-muted max-w-sm">
                    Votre retour aide la communauté à choisir ses futurs partenaires.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-semibold text-text mb-2">Votre note</p>
                    <RatingInput value={avisNote} onChange={setAvisNote} />
                  </div>
                  <Textarea
                    value={avisCommentaire}
                    onChange={(e) => setAvisCommentaire(e.target.value)}
                    placeholder="Décrivez votre expérience… (ex : Jean explique Laravel avec beaucoup de pédagogie.)"
                    maxLength={500}
                    rows={4}
                    aria-label="Commentaire de l'avis"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-muted">{avisCommentaire.length} / 500</p>
                    <Button
                      variant="accent"
                      loading={envoiAvis}
                      disabled={avisNote < 1}
                      onClick={soumettreAvis}
                    >
                      Publier l'avis
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Colonne latérale */}
        <div className="space-y-6">
          {/* Infos de session */}
          <Card>
            <CardHeader title="Informations" />
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-lg bg-soft text-text flex items-center justify-center shrink-0">
                  <CalendarCheck className="size-4" />
                </div>
                <div>
                  <p className="text-xs text-muted">Date</p>
                  <p className="font-semibold text-text">{formatDate(echange.date)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-lg bg-soft text-text flex items-center justify-center shrink-0">
                  <Clock className="size-4" />
                </div>
                <div>
                  <p className="text-xs text-muted">Heure</p>
                  <p className="font-semibold text-text">{echange.heure}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-lg bg-soft text-text flex items-center justify-center shrink-0">
                  <ModeIcone className="size-4" />
                </div>
                <div>
                  <p className="text-xs text-muted">Mode</p>
                  <p className="font-semibold text-text">
                    {MODES_ECHANGE.find((m) => m.value === echange.mode)?.label}
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t border-border/60 flex items-center gap-3">
                <Avatar nom={autre.nom} prenom={autre.prenom} id={autre.id} photo={autre.photo} size="md" />
                <div className="min-w-0">
                  <p className="text-xs text-muted">Partenaire</p>
                  <Link href={`/profil/${autre.id}`} className="font-semibold text-text hover:text-accent transition-colors block truncate">
                    {autre.nom} {autre.prenom}
                  </Link>
                  <Rating note={autre.noteMoyenne} size="sm" showValue={false} />
                </div>
              </div>
            </div>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader title="Actions" />
            <div className="space-y-2">
              <Link href={`/messages?echange=${echange.id}`} className="btn-primary w-full justify-center inline-flex items-center gap-2">
                <MessageSquare className="size-4" />
                Ouvrir la messagerie
                <span className="size-5 rounded-full bg-soft text-[10px] font-bold flex items-center justify-center">
                  {nbMessages}
                </span>
              </Link>
              {echange.statut === "accepte" && (
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={action}
                  onClick={() => changerStatut("planifie")}
                >
                  Planifier l'échange
                </Button>
              )}
              {echange.statut === "planifie" && (
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={action}
                  onClick={() => changerStatut("en_cours")}
                >
                  Commencer l'échange
                </Button>
              )}
              {echange.statut === "en_cours" && (
                <Button
                  variant="primary"
                  className="w-full"
                  disabled={action}
                  onClick={() => changerStatut("termine")}
                >
                  Marquer comme terminé
                </Button>
              )}
              {!["termine", "annule"].includes(echange.statut) && (
                <Button
                  variant="danger"
                  className="w-full"
                  disabled={action}
                  onClick={() => changerStatut("annule")}
                >
                  <CalendarX2 className="size-4" />
                  Annuler l'échange
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
