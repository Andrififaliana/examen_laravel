"use client";

import { FolderKanban, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { AdminGuard } from "@/components/admin/admin-guard";
import { AdminNav } from "@/components/admin/admin-nav";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { creerCategorie, getCategories, modifierCategorie, supprimerCategorie } from "@/lib/api";
import { CATEGORIE_ICON_OPTIONS, CategorieIcone } from "@/lib/icon-map";
import type { Categorie } from "@/lib/types";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [chargement, setChargement] = useState(true);
  const [modalOuverte, setModalOuverte] = useState(false);
  const [edition, setEdition] = useState<Categorie | null>(null);
  const [aSupprimer, setASupprimer] = useState<Categorie | null>(null);
  const [form, setForm] = useState({ nom: "", description: "", icone: "Folder" });
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .finally(() => setChargement(false));
  }, []);

  function ouvrirNouvelle() {
    setEdition(null);
    setForm({ nom: "", description: "", icone: "Folder" });
    setModalOuverte(true);
  }

  function ouvrirEdition(c: Categorie) {
    setEdition(c);
    setForm({ nom: c.nom, description: c.description, icone: c.icone });
    setModalOuverte(true);
  }

  async function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    if (!form.nom.trim()) return;
    setEnvoi(true);
    try {
      if (edition) {
        const maj = await modifierCategorie(edition.id, form);
        setCategories((prev) =>
          prev.map((c) => (c.id === maj.id ? maj : c))
        );
      } else {
        const nouvelle = await creerCategorie(form);
        setCategories((prev) => [...prev, nouvelle]);
      }
      setModalOuverte(false);
    } finally {
      setEnvoi(false);
    }
  }

  if (chargement) {
    return (
      <div className="flex items-center justify-center py-32">
        <span className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <AdminGuard>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Gestion des catégories</h1>
          <p className="text-muted mt-1">
            Les catégories permettent de classer les compétences.
          </p>
        </div>
        <Button variant="accent" onClick={ouvrirNouvelle} className="inline-flex items-center gap-2">
          <Plus className="size-4" />
          Ajouter une catégorie
        </Button>
      </div>

      <AdminNav />

      {categories.length === 0 ? (
        <Card>
          <EmptyState
            icon={FolderKanban}
            title="Aucune catégorie"
            description="Créez votre première catégorie pour organiser les compétences."
          />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((c) => (
            <Card key={c.id} hover className="flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <CategorieIcone nom={c.icone} className="size-8 text-accent" />
                <div className="flex gap-1">
                  <button
                    onClick={() => ouvrirEdition(c)}
                    className="p-2 rounded-lg text-muted hover:text-text hover:bg-soft transition-colors cursor-pointer"
                    aria-label={`Modifier ${c.nom}`}
                  >
                    <Pencil className="size-4" />
                  </button>
                  <button
                    onClick={() => setASupprimer(c)}
                    className="p-2 rounded-lg text-muted hover:text-accent hover:bg-accent/10 transition-colors cursor-pointer"
                    aria-label={`Supprimer ${c.nom}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
              <h3 className="font-display text-lg font-bold text-text mt-3">{c.nom}</h3>
              <p className="text-sm text-muted mt-1 flex-1">{c.description}</p>
            </Card>
          ))}
        </div>
      )}

      {/* Modal création / édition */}
      <Modal
        open={modalOuverte}
        onClose={() => setModalOuverte(false)}
        title={edition ? "Modifier la catégorie" : "Ajouter une catégorie"}
      >
        <form onSubmit={enregistrer} className="space-y-4">
          <div className="grid grid-cols-[72px_1fr] gap-4">
            <Field label="Icône">
              <div className="flex items-center gap-2">
                <CategorieIcone nom={form.icone} className="size-6 text-accent shrink-0" />
                <Select
                  value={form.icone}
                  onChange={(e) => setForm({ ...form, icone: e.target.value })}
                >
                  {CATEGORIE_ICON_OPTIONS.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </Select>
              </div>
            </Field>
            <Field label="Nom">
              <Input
                required
                value={form.nom}
                onChange={(e) => setForm({ ...form, nom: e.target.value })}
                placeholder="Ex : Informatique"
              />
            </Field>
          </div>
          <Field label="Description">
            <Input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Courte description de la catégorie"
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setModalOuverte(false)}>
              Annuler
            </Button>
            <Button type="submit" loading={envoi}>
              {edition ? "Enregistrer" : "Créer"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal suppression */}
      <Modal
        open={aSupprimer !== null}
        onClose={() => setASupprimer(null)}
        title="Supprimer la catégorie"
      >
        {aSupprimer && (
          <div>
            <p className="text-sm text-muted leading-relaxed">
              Voulez-vous supprimer la catégorie{" "}
              <span className="font-semibold text-text">{aSupprimer.nom}</span> ?
              Les compétences associées ne seront plus catégorisées.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setASupprimer(null)}>
                Annuler
              </Button>
              <Button
                variant="danger"
                onClick={async () => {
                  await supprimerCategorie(aSupprimer.id);
                  setCategories((prev) => prev.filter((c) => c.id !== aSupprimer.id));
                  setASupprimer(null);
                }}
              >
                Supprimer
              </Button>
            </div>
          </div>
        )}
      </Modal>
      </div>
    </AdminGuard>
  );
}
