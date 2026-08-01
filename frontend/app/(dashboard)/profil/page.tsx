"use client";

import { Camera, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { getDisponibilites } from "@/lib/api";
import { JOURS_SEMAINE } from "@/lib/constants";
import { UTILISATEUR_DEMO_ID, usersMock } from "@/lib/mock-data";
import type { Disponibilite, User } from "@/lib/types";
import { cn } from "@/lib/utils";

const INTERETS_SUGGERES = [
  "Laravel", "PHP", "JavaScript", "React", "Design", "Photoshop",
  "Anglais", "Cuisine", "Guitare", "Piano", "SEO", "Marketing",
  "Pâtisserie", "Sport", "Voyage", "Photographie",
];

export default function ProfilPage() {
  const [user, setUser] = useState<User | null>(null);
  const [disponibilites, setDisponibilites] = useState<Disponibilite[]>([]);
  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    biographie: "",
    localisation: "",
    email: "",
  });
  const [interets, setInterets] = useState<string[]>([]);
  const [sauvegarde, setSauvegarde] = useState(false);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem("user");
    let utilisateur: User | undefined;
    if (raw) {
      try {
        utilisateur = JSON.parse(raw) as User;
      } catch {
        /* données corrompues */
      }
    }
    utilisateur ??= usersMock.find((u) => u.id === UTILISATEUR_DEMO_ID)!;
    // Hydratation du formulaire depuis le stockage local (côté client uniquement).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUser(utilisateur);
    setForm({
      nom: utilisateur.nom,
      prenom: utilisateur.prenom,
      biographie: utilisateur.biographie,
      localisation: utilisateur.localisation ?? "",
      email: utilisateur.email,
    });
    setInterets(utilisateur.centresInteret);

    getDisponibilites(utilisateur.id)
      .then(setDisponibilites)
      .finally(() => setChargement(false));
  }, []);

  function basculerInteret(interet: string) {
    setInterets((prev) =>
      prev.includes(interet) ? prev.filter((i) => i !== interet) : [...prev, interet]
    );
  }

  function basculerCreneau(jour: string) {
    setDisponibilites((prev) => {
      const existe = prev.find((d) => d.jour === jour);
      if (existe) return prev.filter((d) => d.jour !== jour);
      // Créneau par défaut de la démo ; avec Laravel, l'utilisateur
      // choisirait ses propres créneaux horaires.
      return [...prev, { id: Date.now(), userId: user?.id ?? 1, jour, creneaux: ["18:00 - 21:00"] }];
    });
  }

  async function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    setSauvegarde(true);
    // Dans le mode démo, on enregistre le profil localement.
    // Avec Laravel : apiRequest("/profil", { method: "PUT", body: JSON.stringify(payload) })
    if (user) {
      const maj = { ...user, ...form, centresInteret: interets };
      localStorage.setItem("user", JSON.stringify(maj));
      setUser(maj);
    }
    await new Promise((r) => setTimeout(r, 600));
    setSauvegarde(false);
  }

  if (chargement || !user) {
    return (
      <div className="flex items-center justify-center py-32">
        <span className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Mon profil</h1>
        <p className="text-muted mt-1">
          Présentez-vous à la communauté pour être trouvé plus facilement.
        </p>
      </div>

      {/* Photo et identité */}
      <Card className="flex flex-col sm:flex-row items-center gap-6">
        <div className="relative">
          <Avatar nom={user.nom} prenom={user.prenom} id={user.id} photo={user.photo} size="xl" />
          <button
            className="absolute -bottom-1 -right-1 size-8 rounded-full bg-accent text-white flex items-center justify-center shadow-card cursor-pointer hover:bg-accent-hover transition-colors"
            aria-label="Changer la photo de profil"
            type="button"
          >
            <Camera className="size-4" />
          </button>
        </div>
        <div className="text-center sm:text-left">
          <p className="font-display text-xl font-bold text-text">
            {user.prenom} {user.nom}
          </p>
          <p className="text-sm text-muted mt-1">
            {user.noteMoyenne > 0
              ? `${user.noteMoyenne.toLocaleString("fr-FR", { minimumFractionDigits: 1 })}/5 · ${user.nbAvis} avis · ${user.nbEchanges} échanges`
              : "Nouveau membre"}
          </p>
          <p className="text-xs text-muted mt-0.5">{user.email}</p>
        </div>
      </Card>

      <form onSubmit={enregistrer} className="space-y-6">
        {/* Informations personnelles */}
        <Card>
          <CardHeader title="Informations personnelles" />
          <div className="grid sm:grid-cols-2 gap-5">
            <Field label="Prénom">
              <Input
                value={form.prenom}
                onChange={(e) => setForm({ ...form, prenom: e.target.value })}
              />
            </Field>
            <Field label="Nom">
              <Input
                value={form.nom}
                onChange={(e) => setForm({ ...form, nom: e.target.value })}
              />
            </Field>
            <Field label="Adresse email">
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Field>
            <Field label="Localisation (optionnel)" hint="Ville ou région">
              <Input
                value={form.localisation}
                onChange={(e) => setForm({ ...form, localisation: e.target.value })}
                placeholder="Ex : Lyon"
              />
            </Field>
          </div>
        </Card>

        {/* Biographie */}
        <Card>
          <CardHeader
            title="Biographie"
            subtitle="Présentez votre parcours, vos passions et votre approche."
          />
          <Textarea
            rows={5}
            maxLength={500}
            value={form.biographie}
            onChange={(e) => setForm({ ...form, biographie: e.target.value })}
            placeholder="Développeur passionné, j'aime transmettre mes connaissances…"
          />
          <p className="text-xs text-muted mt-1.5 text-right">
            {form.biographie.length} / 500
          </p>
        </Card>

        {/* Centres d'intérêt */}
        <Card>
          <CardHeader
            title="Centres d'intérêt"
            subtitle="Cliquez pour ajouter ou retirer des intérêts."
          />
          <div className="flex flex-wrap gap-2">
            {INTERETS_SUGGERES.map((interet) => {
              const actif = interets.includes(interet);
              return (
                <button
                  key={interet}
                  type="button"
                  onClick={() => basculerInteret(interet)}
                  className={cn(
                    "px-3.5 py-1.5 rounded-full text-sm font-medium transition-all cursor-pointer",
                    actif
                      ? "bg-primary text-white shadow-primary"
                      : "bg-soft text-muted hover:bg-surface hover:text-text"
                  )}
                >
                  {interet}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Disponibilités */}
        <Card>
          <CardHeader
            title="Disponibilités"
            subtitle="Indiquez les jours où vous êtes disponible pour les échanges."
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {JOURS_SEMAINE.map((jour) => {
              const actif = disponibilites.some((d) => d.jour === jour);
              return (
                <button
                  key={jour}
                  type="button"
                  onClick={() => basculerCreneau(jour)}
                  className={cn(
                    "px-3 py-2.5 rounded-xl text-sm font-semibold transition-all border cursor-pointer",
                    actif
                      ? "bg-primary text-white border-primary"
                      : "border-border text-muted hover:border-primary/40 hover:text-text"
                  )}
                >
                  {actif && <Check className="size-3.5 inline mr-1" />}
                  {jour}
                </button>
              );
            })}
          </div>
          {disponibilites.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {disponibilites.map((d) => (
                <span key={d.id} className="px-3 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-medium">
                  {d.jour} · {d.creneaux.join(", ")}
                </span>
              ))}
            </div>
          )}
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" loading={sauvegarde}>
            Enregistrer les modifications
          </Button>
        </div>
      </form>
    </div>
  );
}
