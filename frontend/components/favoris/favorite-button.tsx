"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { ajouterFavori, getFavoris, supprimerFavori } from "@/lib/api";
import type { Favori } from "@/lib/types";

interface FavoriteButtonProps {
  expertId: number;
  className?: string;
}

/**
 * Bouton cœur « ajouter / retirer des favoris ».
 * Affiche l'état actuel (favori ou non) pour l'utilisateur connecté ;
 * redirige vers la connexion si aucun utilisateur n'est authentifié.
 */
export function FavoriteButton({ expertId, className }: FavoriteButtonProps) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [favori, setFavori] = useState<Favori | null>(null);
  const [chargement, setChargement] = useState(false);
  const [verifie, setVerifie] = useState(false);

  useEffect(() => {
    if (!user || verifie) return;
    getFavoris()
      .then((favoris) => {
        setFavori(favoris.find((f) => f.expertId === expertId) ?? null);
      })
      .catch(() => {})
      .finally(() => setVerifie(true));
  }, [user, expertId, verifie]);

  async function basculer() {
    if (!user) {
      router.push(`/connexion?next=/profil/${expertId}`);
      return;
    }
    setChargement(true);
    try {
      if (favori) {
        await supprimerFavori(favori.id);
        setFavori(null);
      } else {
        const nouveau = await ajouterFavori(expertId);
        setFavori(nouveau);
      }
    } catch {
      /* erreur silencieuse */
    } finally {
      setChargement(false);
    }
  }

  // En attendant l'authentification (hydratation) : bouton désactivé.
  const desactive = authLoading || chargement;

  return (
    <Button
      variant={favori ? "accent" : "outline"}
      size="icon"
      onClick={basculer}
      disabled={desactive}
      loading={chargement}
      aria-label={
        favori
          ? "Retirer des favoris"
          : "Ajouter aux favoris"
      }
      aria-pressed={Boolean(favori)}
      title={
        favori
          ? "Retirer des favoris"
          : "Ajouter aux favoris"
      }
      className={className}
    >
      <Heart className={`size-5 ${favori ? "fill-current" : ""}`} />
    </Button>
  );
}
