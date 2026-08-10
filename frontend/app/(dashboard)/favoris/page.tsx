"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, MapPin, Star, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Rating } from "@/components/ui/rating";
import { getFavoris, supprimerFavori } from "@/lib/api";
import type { Favori } from "@/lib/types";
import { formatNote, nomComplet } from "@/lib/utils";

export default function FavorisPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [favoris, setFavoris] = useState<Favori[]>([]);
  const [chargement, setChargement] = useState(true);
  const [retraitEnCours, setRetraitEnCours] = useState<number | null>(null);

  useEffect(() => {
    if (!user) return;
    getFavoris()
      .then((f) => setFavoris(f))
      .finally(() => setChargement(false));
  }, [user]);

  async function retirer(favoriId: number) {
    setRetraitEnCours(favoriId);
    try {
      await supprimerFavori(favoriId);
      setFavoris((prev) => prev.filter((f) => f.id !== favoriId));
    } catch {
      /* erreur silencieuse : la carte reste affichée */
    } finally {
      setRetraitEnCours(null);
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

  const favorisValides = favoris.filter((f) => f.expert !== null);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Mes favoris</h1>
        <p className="text-muted mt-1">
          Les experts que vous avez enregistrés pour les retrouver facilement.
        </p>
      </div>

      {favorisValides.length === 0 ? (
        <Card>
          <EmptyState
            icon={Heart}
            title="Aucun favori"
            description="Enregistrez des experts ou des compétences pour les retrouver facilement."
            action={
              <Link href="/explorer">
                <Button variant="outline">Explorer les compétences</Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {favorisValides.map((f) => {
            const expert = f.expert!;
            return (
              <Card key={f.id} hover className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <Avatar nom={expert.nom} prenom={expert.prenom} id={expert.id} photo={expert.photo} size="lg" />
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-bold text-text truncate">
                      {nomComplet(expert)}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-muted mt-0.5">
                      {expert.localisation ? (
                        <>
                          <MapPin className="size-3" />
                          {expert.localisation}
                        </>
                      ) : (
                        <span>Localisation inconnue</span>
                      )}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-text">
                    <Star className="size-4 text-accent fill-current" />
                    {formatNote(expert.noteMoyenne)}
                  </span>
                </div>
                <p className="text-sm text-muted leading-relaxed line-clamp-2">
                  {expert.biographie || "Aucune biographie renseignée."}
                </p>
                <Rating note={expert.noteMoyenne} nbAvis={expert.nbAvis} size="sm" />
                <div className="flex gap-2 mt-auto">
                  <Link
                    href={`/profil/${expert.id}`}
                    className="btn-outline flex-1 justify-center inline-flex items-center text-sm"
                  >
                    Voir le profil
                  </Link>
                  <Link
                    href={`/echanges/nouveau?expert=${expert.id}`}
                    className="btn-primary flex-1 justify-center inline-flex items-center text-sm"
                  >
                    Demander un échange
                  </Link>
                  <Button
                    variant="danger"
                    size="icon"
                    loading={retraitEnCours === f.id}
                    onClick={() => retirer(f.id)}
                    aria-label={`Retirer ${nomComplet(expert)} des favoris`}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
