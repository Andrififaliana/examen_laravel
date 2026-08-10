"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { publierPublication } from "@/lib/api";
import type { Publication } from "@/lib/types";

interface PublicationComposerProps {
  onPublie: (publication: Publication) => void;
}

/** Zone de rédaction d'une publication du fil d'actualité. */
export function PublicationComposer({ onPublie }: PublicationComposerProps) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [contenu, setContenu] = useState("");
  const [envoi, setEnvoi] = useState(false);

  async function publier() {
    if (!user) {
      router.push("/connexion?next=/fil");
      return;
    }
    const texte = contenu.trim();
    if (!texte || envoi) return;
    setEnvoi(true);
    try {
      const publication = await publierPublication(texte);
      setContenu("");
      onPublie(publication);
    } catch {
      /* erreur silencieuse : l'utilisateur garde son texte */
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="card p-4">
      <div className="flex gap-3">
        {user && !loading ? (
          <Avatar nom={user.nom} prenom={user.prenom} id={user.id} photo={user.photo} />
        ) : (
          <Avatar nom="" prenom="" id={0} />
        )}
        <textarea
          value={contenu}
          onChange={(e) => setContenu(e.target.value)}
          placeholder={
            user ? "Partagez ce que vous faites en ce moment…" : "Connectez-vous pour publier…"
          }
          rows={3}
          className="flex-1 resize-none bg-soft border border-border/60 rounded-xl px-4 py-3 text-sm text-text outline-none placeholder:text-muted focus:ring-2 focus:ring-accent/60 transition-shadow"
        />
      </div>
      <div className="flex justify-end mt-3">
        <Button size="sm" onClick={publier} disabled={!contenu.trim()} loading={envoi}>
          <Send className="size-4" /> Publier
        </Button>
      </div>
    </div>
  );
}