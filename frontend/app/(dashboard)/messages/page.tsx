"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Send, MessageSquare } from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { getEchanges, getMessages, envoyerMessage } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import type { Echange, Message } from "@/lib/types";
import { cn, formatDate, formatDateHeure } from "@/lib/utils";

function MessagesContent() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const echangeParam = searchParams.get("echange");

  const [echanges, setEchanges] = useState<Echange[]>([]);
  const [echangeActif, setEchangeActif] = useState<number | null>(
    echangeParam ? Number(echangeParam) : null
  );
  const [messages, setMessages] = useState<Message[]>([]);
  const [contenu, setContenu] = useState("");
  const [chargement, setChargement] = useState(true);
  const [envoi, setEnvoi] = useState(false);
  const finListeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    getEchanges()
      .then((e) => {
        const miens = e.filter(
          (x) => x.demandeurId === user.id || x.expertId === user.id
        );
        setEchanges(miens);
        // Valide l'échange actif (issu du paramètre d'URL) par rapport aux
        // conversations de l'utilisateur ; sinon, retombe sur la première.
        setEchangeActif((actuel) =>
          actuel && miens.some((m) => m.id === actuel) ? actuel : miens[0]?.id ?? null
        );
      })
      .finally(() => setChargement(false));
  }, [user]);

  // Synchronise la conversation active quand le paramètre d'URL change
  // (navigation client entre /messages?echange=1 et /messages?echange=2).
  // L'échange est validé par rapport aux conversations chargées : un
  // paramètre invalide (ou NaN) ne remplace pas une conversation valide.
  useEffect(() => {
    if (!echangeParam) return;
    const id = Number(echangeParam);
    // Validation par rapport aux conversations déjà chargées.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEchangeActif((actuel) =>
      echanges.some((m) => m.id === id) ? id : actuel
    );
  }, [echangeParam, echanges]);

  useEffect(() => {
    if (!echangeActif) return;
    getMessages(echangeActif).then(setMessages);
  }, [echangeActif]);

  useEffect(() => {
    finListeRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, echangeActif]);

  const autre = (e: Echange) => ({
    id: e.demandeurId === user?.id ? e.expertId : e.demandeurId,
    nom: "Utilisateur",
    prenom: "",
    photo: null,
  });

  const echangeCourant = echanges.find((e) => e.id === echangeActif);

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    if (!contenu.trim() || !echangeActif) return;
    setEnvoi(true);
    try {
      const nouveau = await envoyerMessage(echangeActif, contenu.trim());
      setMessages((prev) => [...prev, nouveau]);
      setContenu("");
    } finally {
      setEnvoi(false);
    }
  }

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
        <h1 className="page-title">Messagerie</h1>
        <p className="text-muted mt-1">
          Échangez avec vos partenaires pour organiser vos séances.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Liste des conversations */}
        <Card className="p-3 h-[70vh] overflow-y-auto">
          {echanges.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="Aucune conversation"
              description="Lancez un échange pour commencer à discuter."
            />
          ) : (
            <div className="space-y-1">
              {echanges.map((e) => {
                const autreParticipant = autre(e);
                return (
                  <button
                    key={e.id}
                    onClick={() => setEchangeActif(e.id)}
                    className={cn(
                      "w-full flex items-center gap-3 p-3 rounded-xl transition-colors text-left cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
                      echangeActif === e.id ? "bg-soft" : "hover:bg-soft"
                    )}
                  >
                    <Avatar
                      nom={autreParticipant.nom}
                      prenom={autreParticipant.prenom}
                      id={autreParticipant.id}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-text truncate">
                        {autreParticipant.nom} {autreParticipant.prenom}
                      </p>
                      <p className="text-xs text-muted truncate">
                        Échange #{e.id} · {formatDate(e.date)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        {/* Fenêtre de discussion */}
        <Card className="lg:col-span-2 flex flex-col h-[70vh] p-0 overflow-hidden">
          {!echangeCourant ? (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState
                icon={MessageSquare}
                title="Sélectionnez une conversation"
                description="Choisissez un échange à gauche pour afficher les messages."
              />
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 p-4 border-b border-border/60 bg-surface/50">
                <Avatar
                  nom={autre(echangeCourant).nom}
                  prenom={autre(echangeCourant).prenom}
                  id={autre(echangeCourant).id}
                  size="md"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-text">
                    {autre(echangeCourant).nom} {autre(echangeCourant).prenom}
                  </p>
                  <p className="text-xs text-muted">
                    Échange #{echangeCourant.id}
                  </p>
                </div>
                <Link
                  href={`/echanges/${echangeCourant.id}`}
                  className="ml-auto text-xs font-semibold text-accent hover:text-accent transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent/60 rounded-lg"
                >
                  Voir l'échange →
                </Link>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 && (
                  <p className="text-center text-sm text-muted py-10">
                    Aucun message. Lancez la conversation !
                  </p>
                )}
                {messages.map((m) => {
                  const moi = m.expediteurId === user?.id;
                  return (
                    <div
                      key={m.id}
                      className={cn("flex", moi ? "justify-end" : "justify-start")}
                    >
                      <div
                        className={cn(
                          "max-w-[75%] rounded-2xl px-4 py-2.5 text-sm",
                          moi
                             ? "bg-card text-text rounded-br-md"
                            : "bg-soft text-text rounded-bl-md"
                        )}
                      >
                        <p className="leading-relaxed">{m.contenu}</p>
                        <p
                          className={cn(
                            "text-[10px] mt-1",
                            moi ? "text-white/60" : "text-muted"
                          )}
                        >
                          {formatDateHeure(m.creeLe)}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={finListeRef} />
              </div>

              <form onSubmit={envoyer} className="p-3 border-t border-border/60 bg-surface/50">
                <div className="flex items-center gap-2">
                  <input
                    value={contenu}
                    onChange={(e) => setContenu(e.target.value)}
                    placeholder="Écrivez votre message…"
                    aria-label="Message"
                    className="flex-1 bg-card border border-border rounded-input px-4 py-2.5 text-sm outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/10 transition-all"
                  />
                  <button
                    type="submit"
                    disabled={envoi || !contenu.trim()}
                    className="btn-primary shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label="Envoyer le message"
                  >
                    <Send className="size-4" />
                  </button>
                </div>
              </form>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-32">
          <span className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
        </div>
      }
    >
      <MessagesContent />
    </Suspense>
  );
}
