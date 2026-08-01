"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { Footer } from "@/components/layout/footer";
import { SkillCard } from "@/components/skills/skill-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/input";
import { getCategories, getCompetences, getUtilisateurs } from "@/lib/api";
import { NIVEAUX } from "@/lib/constants";
import type { Categorie, Competence, TypeCompetence, User } from "@/lib/types";

function RechercheContent() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const categorieSlug = searchParams.get("categorie") ?? "";

  const [competences, setCompetences] = useState<Competence[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [chargement, setChargement] = useState(true);

  const [motCle, setMotCle] = useState(q);
  const [categorie, setCategorie] = useState("");
  const [niveau, setNiveau] = useState("");
  const [type, setType] = useState<"" | TypeCompetence>("");

  // Synchronise le champ de recherche avec le paramètre d'URL via le motif
  // « ajuster l'état pendant le rendu » recommandé par React.
  const [qPrecedent, setQPrecedent] = useState(q);
  if (q !== qPrecedent) {
    setQPrecedent(q);
    setMotCle(q);
  }

  useEffect(() => {
    Promise.all([getCompetences(), getUtilisateurs(), getCategories()])
      .then(([c, u, cat]) => {
        setCompetences(c);
        setUsers(u);
        setCategories(cat);
        // Applique le filtre de catégorie passé dans l'URL (ex : depuis le pied
        // de page : /recherche?categorie=informatique) en recherchant par nom.
        if (categorieSlug) {
          const cible = cat.find(
            (x) => x.nom.toLowerCase() === categorieSlug.toLowerCase()
          );
          if (cible) setCategorie(String(cible.id));
        }
      })
      .finally(() => setChargement(false));
  }, [categorieSlug]);

  const expertDe = (userId: number) =>
    users.find((u) => u.id === userId) ?? users[0];

  const resultats = useMemo(() => {
    const terme = motCle.trim().toLowerCase();
    return competences
      .filter((c) => !terme || c.nom.toLowerCase().includes(terme))
      .filter((c) => !categorie || c.categorieId === Number(categorie))
      .filter((c) => !niveau || c.niveau === niveau)
      .filter((c) => !type || c.type === type)
      .sort((a, b) => {
        const noteA = users.find((u) => u.id === a.userId)?.noteMoyenne ?? 0;
        const noteB = users.find((u) => u.id === b.userId)?.noteMoyenne ?? 0;
        return noteB - noteA;
      });
  }, [competences, users, motCle, categorie, niveau, type]);

  const filtresActifs = Boolean(motCle || categorie || niveau || type);

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />

      <section className="bg-card text-text py-10">
        <div className="container-custom">
          <h1 className="text-2xl sm:text-3xl font-bold">Explorer les compétences</h1>
          <p className="mt-2 text-muted text-sm sm:text-base">
            Trouvez l'expert idéal pour apprendre ce qui vous passionne.
          </p>

          <form
            action="/recherche"
            className="mt-6 flex items-center gap-2               bg-card rounded-input p-2 max-w-2xl"
          >
            <Search className="size-5 text-muted ml-3 shrink-0" />
            <input
              name="q"
              type="text"
              defaultValue={q}
              aria-label="Rechercher une compétence"
              placeholder="Rechercher une compétence (ex : Laravel, Photoshop…)"
              className="flex-1 bg-transparent outline-none text-sm py-2.5 placeholder-muted/70 min-w-0 text-text"
            />
            <button type="submit" className="btn-accent shrink-0">
              Rechercher
            </button>
          </form>
        </div>
      </section>

      <section className="container-custom py-8 flex-1">
        {/* Filtres */}
        <div className="flex flex-col gap-3 mb-8">
          <div className="flex items-center gap-2 text-sm font-semibold text-text">
            <SlidersHorizontal className="size-4" />
            Filtres
            {filtresActifs && (
              <button
                onClick={() => {
                  setMotCle("");
                  setCategorie("");
                  setNiveau("");
                  setType("");
                }}
                className="inline-flex items-center gap-1 text-xs text-accent hover:underline cursor-pointer"
              >
                <X className="size-3" /> Réinitialiser
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <Input
              value={motCle}
              onChange={(e) => setMotCle(e.target.value)}
              placeholder="Mot-clé…"
              aria-label="Mot-clé"
            />
            <Select value={categorie} onChange={(e) => setCategorie(e.target.value)} aria-label="Catégorie">
              <option value="">Toutes les catégories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icone} {c.nom}
                </option>
              ))}
            </Select>
            <Select value={niveau} onChange={(e) => setNiveau(e.target.value)} aria-label="Niveau">
              <option value="">Tous les niveaux</option>
              {NIVEAUX.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </Select>
            <Select value={type} onChange={(e) => setType(e.target.value as "" | TypeCompetence)} aria-label="Type">
              <option value="">Tous les types</option>
              <option value="offre">Offres (je peux enseigner)</option>
              <option value="demande">Demandes (je souhaite apprendre)</option>
            </Select>
          </div>
        </div>

        {/* Résultats */}
        {chargement ? (
          <div className="flex items-center justify-center py-32">
            <span className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          </div>
        ) : resultats.length === 0 ? (
          <EmptyState
            icon={Search}
            title="Aucun résultat"
            description="Essayez de modifier vos critères de recherche ou d'élargir vos filtres."
          />
        ) : (
          <>
            <p className="text-sm text-muted mb-4">
              <span className="font-semibold text-text">{resultats.length}</span>{" "}
              compétence{resultats.length > 1 ? "s" : ""} trouvée{resultats.length > 1 ? "s" : ""}
            </p>
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {resultats.map((c) => (
                <SkillCard
                  key={c.id}
                  competence={c}
                  expert={expertDe(c.userId)}
                  categorieNom={categories.find((x) => x.id === c.categorieId)?.nom}
                />
              ))}
            </div>
          </>
        )}
      </section>

      <Footer />
    </div>
  );
}

export default function RecherchePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex flex-col">
          <PublicHeader />
          <div className="flex-1 flex items-center justify-center">
            <span className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          </div>
          <Footer />
        </div>
      }
    >
      <RechercheContent />
    </Suspense>
  );
}
