"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { creerCompetence, getCategories } from "@/lib/api";
import { NIVEAUX } from "@/lib/constants";
import { useAuth } from "@/contexts/auth-context";
import type { Categorie, Niveau, TypeCompetence } from "@/lib/types";

export default function NouvelleCompetencePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [form, setForm] = useState({
    nom: "",
    categorieId: "",
    niveau: "Débutant" as Niveau,
    type: "offre" as TypeCompetence,
    description: "",
    disponibilite: "",
  });
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  useEffect(() => {
    getCategories().then(setCategories);
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);

    if (!form.nom.trim() || !form.categorieId) {
      setErreur("Le nom et la catégorie sont obligatoires.");
      return;
    }
    if (form.description.trim().length < 20) {
      setErreur("La description doit contenir au moins 20 caractères.");
      return;
    }

    setChargement(true);
    try {
      await creerCompetence({
        userId: user?.id ?? 0,
        categorieId: Number(form.categorieId),
        nom: form.nom.trim(),
        niveau: form.niveau,
        type: form.type,
        description: form.description.trim(),
        disponibilite: form.disponibilite.trim() || null,
      });
      router.push("/competences");
    } catch (err) {
      setErreur(err instanceof Error ? err.message : "Impossible de créer la compétence");
    } finally {
      setChargement(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <Link
          href="/competences"
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-accent transition-colors"
        >
          <ArrowLeft className="size-4" /> Retour à mes compétences
        </Link>
        <h1 className="page-title mt-3">Publier une compétence</h1>
        <p className="text-muted mt-1">
          Indiquez ce que vous pouvez enseigner ou ce que vous souhaitez apprendre.
        </p>
      </div>

      <Card>
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-5">
            <Field label="Nom de la compétence" hint="Ex : Laravel, Photoshop, Anglais…">
              <Input
                required
                value={form.nom}
                onChange={(e) => setForm({ ...form, nom: e.target.value })}
                placeholder="Ex : Laravel"
              />
            </Field>
            <Field label="Catégorie">
              <Select
                required
                value={form.categorieId}
                onChange={(e) => setForm({ ...form, categorieId: e.target.value })}
              >
                <option value="" disabled>
                  Choisir une catégorie…
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icone} {c.nom}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <Field label="Type">
              <Select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as TypeCompetence })}
              >
                <option value="offre">Je peux enseigner (offre)</option>
                <option value="demande">Je souhaite apprendre (demande)</option>
              </Select>
              {form.type === "demande" && (
                <p className="mt-2 text-xs text-accent/80 bg-accent/10 rounded-xl px-3 py-2">
                  Un besoin d'apprentissage sera créé automatiquement et apparaîtra dans « Mes besoins ».
                </p>
              )}
            </Field>
            <Field label="Niveau">
              <Select
                value={form.niveau}
                onChange={(e) => setForm({ ...form, niveau: e.target.value as Niveau })}
              >
                {NIVEAUX.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <Field label="Description" hint="Minimum 20 caractères. Détaillez votre approche ou votre objectif.">
            <Textarea
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Décrivez ce que vous proposez ou ce que vous cherchez à apprendre…"
              rows={4}
            />
          </Field>

          <Field label="Disponibilité (optionnel)" hint="Ex : soirées, week-ends, lundi et mercredi…">
            <Input
              value={form.disponibilite}
              onChange={(e) => setForm({ ...form, disponibilite: e.target.value })}
              placeholder="Ex : Soirées et week-ends"
            />
          </Field>

          {erreur && (
            <p className="text-sm font-medium text-accent bg-accent/10 rounded-xl px-4 py-2.5">
              {erreur}
            </p>
          )}

          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" loading={chargement}>
              Publier la compétence
            </Button>
            <Button type="button" variant="ghost" onClick={() => router.push("/competences")}>
              Annuler
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
