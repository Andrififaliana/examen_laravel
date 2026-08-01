"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CalendarPlus, Send } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { Rating } from "@/components/ui/rating";
import { envoyerDemande, getCompetences, getUtilisateurs } from "@/lib/api";
import type { Competence, User } from "@/lib/types";
import { nomComplet } from "@/lib/utils";

function NouveauEchangeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const expertId = Number(searchParams.get("expert"));

  const [expert, setExpert] = useState<User | null>(null);
  const [competences, setCompetences] = useState<Competence[]>([]);
  const [competenceId, setCompetenceId] = useState("");
  const [message, setMessage] = useState("");
  const [dateProposee, setDateProposee] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(true);
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    Promise.all([getUtilisateurs(), getCompetences()])
      .then(([users, comps]) => {
        const cible = users.find((u) => u.id === expertId);
        setExpert(cible ?? null);
        if (cible) {
          const offres = comps.filter((c) => c.userId === cible.id && c.type === "offre");
          setCompetences(offres);
        }
      })
      .finally(() => setChargement(false));
  }, [expertId]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    if (!expert) return;
    if (!competenceId) {
      setErreur("Veuillez choisir une compétence.");
      return;
    }
    if (message.trim().length < 10) {
      setErreur("Votre message doit contenir au moins 10 caractères.");
      return;
    }
    setEnvoi(true);
    try {
      await envoyerDemande({
        expertId: expert.id,
        competenceId: Number(competenceId),
        message: message.trim(),
        dateProposee: dateProposee ? new Date(dateProposee).toISOString() : null,
      });
      router.push("/echanges");
      router.refresh();
    } catch (err) {
      setErreur(err instanceof Error ? err.message : "Impossible d'envoyer la demande");
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <Link
          href={expert ? `/profil/${expert.id}` : "/recherche"}
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-primary transition-colors"
        >
          <ArrowLeft className="size-4" /> Retour
        </Link>
        <h1 className="page-title mt-3">Demander un échange</h1>
        <p className="text-muted mt-1">
          Envoyez votre demande à l'expert de votre choix. Il pourra l'accepter,
          la refuser ou proposer une autre date.
        </p>
      </div>

      {chargement ? (
        <div className="flex items-center justify-center py-24">
          <span className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : expert ? (
        <>
          {/* Carte expert */}
          <Card className="flex items-center gap-4">
            <Avatar nom={expert.nom} prenom={expert.prenom} id={expert.id} photo={expert.photo} size="lg" />
            <div className="flex-1 min-w-0">
              <p className="font-display text-lg font-bold text-text">{nomComplet(expert)}</p>
              <Rating note={expert.noteMoyenne} nbAvis={expert.nbAvis} size="sm" />
            </div>
            <Link
              href={`/profil/${expert.id}`}
              className="text-xs font-semibold text-primary hover:text-accent transition-colors"
            >
              Voir le profil
            </Link>
          </Card>

          <Card>
            <form onSubmit={onSubmit} className="space-y-5">
              <Field label="Compétence concernée">
                <Select
                  required
                  value={competenceId}
                  onChange={(e) => setCompetenceId(e.target.value)}
                >
                  <option value="" disabled>
                    Choisir une compétence…
                  </option>
                  {competences.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nom} — {c.niveau}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field label="Votre message" hint="Présentez votre objectif et vos disponibilités.">
                <Textarea
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Bonjour, j'aimerais apprendre… Seriez-vous disponible pour un échange ?"
                  rows={4}
                />
              </Field>

              <Field label="Date proposée (optionnel)">
                <Input
                  type="datetime-local"
                  value={dateProposee}
                  onChange={(e) => setDateProposee(e.target.value)}
                />
              </Field>

              {erreur && (
                <p className="text-sm font-medium text-accent bg-accent/10 rounded-xl px-4 py-2.5">
                  {erreur}
                </p>
              )}

              <Button type="submit" className="w-full" size="lg" loading={envoi}>
                <Send className="size-4" />
                Envoyer la demande d'échange
              </Button>
              <p className="text-xs text-muted text-center">
                <CalendarPlus className="size-3.5 inline mr-1" />
                La demande sera examinée par {expert.prenom} avant la planification.
              </p>
            </form>
          </Card>
        </>
      ) : (
        <Card>
          <p className="text-sm text-muted py-8 text-center">
            Aucun expert sélectionné.{" "}
            <Link href="/recherche" className="font-semibold text-primary hover:text-accent">
              Rechercher un expert
            </Link>
            .
          </p>
        </Card>
      )}
    </div>
  );
}

export default function NouveauEchangePage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-32">
          <span className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      }
    >
      <NouveauEchangeContent />
    </Suspense>
  );
}
