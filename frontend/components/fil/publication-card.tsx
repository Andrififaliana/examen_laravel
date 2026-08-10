"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, MessageCircle, Sparkles, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import {
  commenterPublication,
  getCommentairesPublication,
  reagirPublication,
  supprimerCommentaire,
  supprimerPublication,
} from "@/lib/api";
import type {
  CommentairePublication,
  Publication,
  TypeReaction,
} from "@/lib/types";
import { cn, tempsRelatif } from "@/lib/utils";

interface PublicationCardProps {
  publication: Publication;
  onSupprime: (id: number) => void;
  onReactionChange: (
    publicationId: number,
    resultat: {
      reactionEncourage: number;
      reactionAdore: number;
      maReaction: TypeReaction | null;
    }
  ) => void;
  onCommente: (publicationId: number, delta: number) => void;
}

export function PublicationCard({
  publication,
  onSupprime,
  onReactionChange,
  onCommente,
}: PublicationCardProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [commentairesOuverts, setCommentairesOuverts] = useState(false);
  const [commentaires, setCommentaires] = useState<CommentairePublication[]>([]);
  const [commentaire, setCommentaire] = useState("");
  const [chargement, setChargement] = useState(false);

  async function reaction(type: TypeReaction) {
    if (!user) {
      router.push("/connexion?next=/fil");
      return;
    }
    try {
      const resultat = await reagirPublication(publication.id, type);
      onReactionChange(publication.id, resultat);
    } catch {
      /* erreur silencieuse */
    }
  }

  async function basculerCommentaires() {
    const ouvrir = !commentairesOuverts;
    setCommentairesOuverts(ouvrir);
    if (ouvrir && commentaires.length === 0) {
      setChargement(true);
      try {
        setCommentaires(await getCommentairesPublication(publication.id));
      } catch {
        /* erreur silencieuse */
      } finally {
        setChargement(false);
      }
    }
  }

  async function envoyerCommentaire() {
    if (!user) {
      router.push("/connexion?next=/fil");
      return;
    }
    const texte = commentaire.trim();
    if (!texte) return;
    try {
      const nouveau = await commenterPublication(publication.id, texte);
      setCommentaires((prev) => [...prev, nouveau]);
      setCommentaire("");
      onCommente(publication.id, 1);
    } catch {
      /* erreur silencieuse */
    }
  }

  async function supprimer() {
    try {
      await supprimerPublication(publication.id);
      onSupprime(publication.id);
    } catch {
      /* erreur silencieuse */
    }
  }

  async function supprimerCommentaireLocal(id: number) {
    try {
      await supprimerCommentaire(id);
      setCommentaires((prev) => prev.filter((c) => c.id !== id));
      onCommente(publication.id, -1);
    } catch {
      /* erreur silencieuse */
    }
  }

  const estAuteur = user?.id === publication.auteur.id;

  return (
    <article className="card p-4">
      <header className="flex items-center gap-3">
        <Link href={`/profil/${publication.auteur.id}`} className="shrink-0">
          <Avatar
            nom={publication.auteur.nom}
            prenom={publication.auteur.prenom}
            id={publication.auteur.id}
            photo={publication.auteur.photo}
          />
        </Link>
        <div className="flex-1 min-w-0">
          <Link
            href={`/profil/${publication.auteur.id}`}
            className="font-semibold text-text hover:text-accent transition-colors"
          >
            {publication.auteur.prenom} {publication.auteur.nom}
          </Link>
          <p className="text-xs text-muted">{tempsRelatif(publication.creeLe)}</p>
        </div>
        {estAuteur && (
          <Button
            variant="ghost"
            size="icon"
            onClick={supprimer}
            aria-label="Supprimer la publication"
          >
            <Trash2 className="size-4 text-muted" />
          </Button>
        )}
      </header>

      <p className="mt-3 text-sm leading-relaxed text-text whitespace-pre-wrap">
        {publication.contenu}
      </p>

      <footer className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
        <button
          onClick={() => reaction("encourager")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer transition-all duration-200",
            publication.maReaction === "encourager"
              ? "bg-accent/15 text-accent"
              : "bg-soft text-muted hover:text-text"
          )}
        >
          <Sparkles className="size-4" /> Encourager
          {publication.reactionEncourage > 0 && <span>{publication.reactionEncourage}</span>}
        </button>
        <button
          onClick={() => reaction("adorer")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer transition-all duration-200",
            publication.maReaction === "adorer"
              ? "bg-accent/15 text-accent"
              : "bg-soft text-muted hover:text-text"
          )}
        >
          <Heart className="size-4" /> Adorer
          {publication.reactionAdore > 0 && <span>{publication.reactionAdore}</span>}
        </button>
        <button
          onClick={basculerCommentaires}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold bg-soft text-muted hover:text-text cursor-pointer transition-all duration-200"
        >
          <MessageCircle className="size-4" /> Commenter
          {publication.nbCommentaires > 0 && <span>{publication.nbCommentaires}</span>}
        </button>
      </footer>

      {commentairesOuverts && (
        <div className="mt-4 space-y-3">
          {chargement ? (
            <p className="text-sm text-muted">Chargement des commentaires…</p>
          ) : (
            commentaires.map((c) => (
              <div key={c.id} className="flex gap-2 items-start">
                <Link href={`/profil/${c.auteur.id}`} className="shrink-0">
                  <Avatar
                    nom={c.auteur.nom}
                    prenom={c.auteur.prenom}
                    id={c.auteur.id}
                    photo={c.auteur.photo}
                    size="sm"
                  />
                </Link>
                <div className="flex-1 bg-soft rounded-xl px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/profil/${c.auteur.id}`}
                      className="text-xs font-semibold text-text hover:text-accent transition-colors"
                    >
                      {c.auteur.prenom} {c.auteur.nom}
                    </Link>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-muted">{tempsRelatif(c.creeLe)}</span>
                      {user?.id === c.auteur.id && (
                        <button
                          onClick={() => supprimerCommentaireLocal(c.id)}
                          aria-label="Supprimer le commentaire"
                          className="text-muted hover:text-text cursor-pointer"
                        >
                          <Trash2 className="size-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-text mt-0.5">{c.contenu}</p>
                </div>
              </div>
            ))
          )}
          <div className="flex gap-2">
            <input
              value={commentaire}
              onChange={(e) => setCommentaire(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") envoyerCommentaire();
              }}
              placeholder="Écrire un commentaire…"
              className="flex-1 bg-soft border border-border/60 rounded-full px-4 py-2 text-sm text-text outline-none placeholder:text-muted focus:ring-2 focus:ring-accent/60 transition-shadow"
            />
            <Button size="sm" onClick={envoyerCommentaire} disabled={!commentaire.trim()}>
              Envoyer
            </Button>
          </div>
        </div>
      )}
    </article>
  );
}