"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/auth-context";
import { inscription } from "@/lib/api-client";

function setCookie(name: string, value: string, days: number) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}

export default function InscriptionPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    email: "",
    password: "",
    passwordConfirmation: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);

    if (form.password.length < 8) {
      setErreur("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (!/[A-Z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      setErreur("Le mot de passe doit contenir au moins une majuscule et un chiffre.");
      return;
    }
    if (form.password !== form.passwordConfirmation) {
      setErreur("Les mots de passe ne correspondent pas.");
      return;
    }

    setChargement(true);
    try {
      const resultat = await inscription(form);
      localStorage.setItem("token", resultat.token);
      localStorage.setItem("user", JSON.stringify(resultat.user));
      setCookie("token", resultat.token, 7);
      setCookie("role", resultat.user.role, 7);
      // Hydrate le contexte immédiatement (le layout racine persiste entre
      // les navigations : sans setUser, le header resterait déconnecté).
      setUser(resultat.user);
      router.push("/tableau-de-bord");
      router.refresh();
    } catch (err) {
      setErreur(err instanceof Error ? err.message : "Inscription impossible");
    } finally {
      setChargement(false);
    }
  }

  return (
    <>
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-text">
        Créer votre compte
      </h1>
      <p className="mt-2 text-muted text-sm">
        Rejoignez la communauté du partage de compétences en quelques secondes.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Prénom">
            <div className="relative">
              <User className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <Input
                required
                value={form.prenom}
                onChange={(e) => set("prenom", e.target.value)}
                placeholder="Marie"
                className="pl-10"
                autoComplete="given-name"
              />
            </div>
          </Field>
          <Field label="Nom">
            <div className="relative">
              <User className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <Input
                required
                value={form.nom}
                onChange={(e) => set("nom", e.target.value)}
                placeholder="Lambert"
                className="pl-10"
                autoComplete="family-name"
              />
            </div>
          </Field>
        </div>

        <Field label="Adresse email">
          <div className="relative">
            <Mail className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <Input
              type="email"
              required
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="vous@exemple.fr"
              className="pl-10"
              autoComplete="email"
            />
          </div>
        </Field>

        <Field label="Mot de passe" hint="8 caractères minimum, dont une majuscule et un chiffre.">
          <div className="relative">
            <Lock className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <Input
              type={showPassword ? "text" : "password"}
              required
              value={form.password}
              onChange={(e) => set("password", e.target.value)}
              placeholder="••••••••"
              className="pl-10 pr-11"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-text transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent/60 rounded-lg"
              aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>

        <Field label="Confirmer le mot de passe">
          <Input
            type={showPassword ? "text" : "password"}
            required
            value={form.passwordConfirmation}
            onChange={(e) => set("passwordConfirmation", e.target.value)}
            placeholder="••••••••"
            autoComplete="new-password"
          />
        </Field>

        {erreur && (
          <p className="text-sm font-medium text-accent bg-accent/10 rounded-xl px-4 py-2.5">
            {erreur}
          </p>
        )}

        <Button type="submit" className="w-full" size="lg" loading={chargement}>
          Créer mon compte
        </Button>

        <p className="text-xs text-muted leading-relaxed">
          En créant un compte, vous acceptez nos conditions d'utilisation et notre
          politique de confidentialité.
        </p>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Déjà un compte ?{" "}
        <Link href="/connexion" className="font-semibold text-accent hover:text-accent transition-colors">
          Se connecter
        </Link>
      </p>
    </>
  );
}
