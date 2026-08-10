"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Send, X } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { publierPublication } from "@/lib/api";
import type { Publication } from "@/lib/types";

interface PublicationComposerProps {
  onPublie: (publication: Publication) => void;
}

interface ImageSelectionnee {
  fichier: File;
  apercu: string;
  nom: string;
}

const MAX_IMAGES = 6;
const MAX_TAILLE_MO = 5;

/** Zone de rédaction d'une publication du fil d'actualité (texte + photos). */
export function PublicationComposer({ onPublie }: PublicationComposerProps) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [contenu, setContenu] = useState("");
  const [images, setImages] = useState<ImageSelectionnee[]>([]);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const selecteurRef = useRef<HTMLInputElement>(null);

  // Révocation des aperçus (URL.createObjectURL) au démontage pour éviter les fuites.
  useEffect(() => {
    return () => {
      images.forEach((img) => URL.revokeObjectURL(img.apercu));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function ajouterImages(liste: FileList | null) {
    if (!liste || liste.length === 0) return;
    setErreur(null);

    const valides: ImageSelectionnee[] = [];
    for (const fichier of Array.from(liste)) {
      if (images.length + valides.length >= MAX_IMAGES) break;
      if (!fichier.type.startsWith("image/")) continue;
      if (fichier.size > MAX_TAILLE_MO * 1024 * 1024) {
        setErreur(`« ${fichier.name} » dépasse ${MAX_TAILLE_MO} Mo (ignorée).`);
        continue;
      }
      valides.push({
        fichier,
        apercu: URL.createObjectURL(fichier),
        nom: fichier.name,
      });
    }

    if (valides.length === 0) return;
    setImages((prev) => {
      if (prev.length + valides.length > MAX_IMAGES) {
        valides.splice(0, MAX_IMAGES - prev.length);
      }
      return [...prev, ...valides];
    });
  }

  function retirerImage(index: number) {
    setImages((prev) => {
      const apres = prev.filter((_, i) => i !== index);
      const retirée = prev[index];
      if (retirée) URL.revokeObjectURL(retirée.apercu);
      return apres;
    });
  }

  async function publier() {
    if (!user) {
      router.push("/connexion?next=/fil");
      return;
    }
    const texte = contenu.trim();
    if ((!texte && images.length === 0) || envoi) return;
    setEnvoi(true);
    setErreur(null);
    try {
      const publication = await publierPublication(
        texte,
        images.map((img) => img.fichier)
      );
      setContenu("");
      images.forEach((img) => URL.revokeObjectURL(img.apercu));
      setImages([]);
      onPublie(publication);
    } catch {
      setErreur("La publication n'a pas pu être enregistrée. Les photos doivent être au format image (max 6, 5 Mo chacune).");
    } finally {
      setEnvoi(false);
    }
  }

  const peutPublier = (contenu.trim() || images.length > 0) && !envoi;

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

      {images.length > 0 && (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {images.map((img, index) => (
            <div key={img.nom + index} className="relative group/aspect">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.apercu}
                alt={img.nom}
                className="aspect-square w-full rounded-lg object-cover border border-border/60"
              />
              <button
                type="button"
                onClick={() => retirerImage(index)}
                aria-label="Retirer l'image"
                className="absolute -top-2 -right-2 rounded-full bg-bg shadow border border-border/60 p-1 text-muted hover:text-text cursor-pointer transition-colors"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ))}
          {images.length < MAX_IMAGES && (
            <button
              type="button"
              onClick={() => selecteurRef.current?.click()}
              aria-label="Ajouter une image"
              className="aspect-square w-full rounded-lg border border-dashed border-border/70 text-muted hover:text-accent flex items-center justify-center cursor-pointer transition-colors"
            >
              <ImagePlus className="size-5" />
            </button>
          )}
        </div>
      )}

      <input
        ref={selecteurRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          ajouterImages(e.target.files);
          e.target.value = "";
        }}
      />

      {erreur && <p className="mt-3 text-xs text-red-500">{erreur}</p>}

      {user && !loading && (
        <div className="flex justify-between items-center mt-3">
          <button
            type="button"
            onClick={() => selecteurRef.current?.click()}
            disabled={images.length >= MAX_IMAGES}
            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold bg-soft text-muted hover:text-text disabled:opacity-50 cursor-pointer transition-all duration-200"
          >
            <ImagePlus className="size-4" />
            {images.length >= MAX_IMAGES
              ? `Limite à ${MAX_IMAGES} photos`
              : `Photos (${images.length}/${MAX_IMAGES})`}
          </button>
          <Button size="sm" onClick={publier} disabled={!peutPublier} loading={envoi}>
            <Send className="size-4" /> Publier
          </Button>
        </div>
      )}
    </div>
  );
}
