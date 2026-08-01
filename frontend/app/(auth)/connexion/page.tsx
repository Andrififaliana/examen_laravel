"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Eye, EyeOff, Hand, Lock, Mail } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/auth-context";
import { connexion } from "@/lib/api-client";

function setCookie(name: string, value: string, days: number) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}

function ConnexionForm() {
  const router = useRouter();
  const { setUser } = useAuth();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    setChargement(true);
    try {
      const resultat = await connexion({ email, password });
      localStorage.setItem("token", resultat.token);
      localStorage.setItem("user", JSON.stringify(resultat.user));
      setCookie("token", resultat.token, 7);
      setCookie("role", resultat.user.role, 7);
      // Met à jour le contexte immédiatement : le layout racine persiste,
      // donc sans setUser le header afficherait encore « Connexion ».
      setUser(resultat.user);
      const redirection =
        next && /^\/(?!\/|\\)/.test(next) && next !== "/connexion"
          ? next
          : "/tableau-de-bord";
      router.push(redirection);
      router.refresh();
    } catch (err) {
      setErreur(err instanceof Error ? err.message : "Connexion impossible");
    } finally {
      setChargement(false);
    }
  }

  return (
    <>
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-text">
        Content de vous revoir <Hand className="size-7 inline" />
      </h1>
      <p className="mt-2 text-muted text-sm">
        Connectez-vous pour retrouver vos échanges et compétences.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        <Field label="Adresse email">
          <div className="relative">
            <Mail className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@exemple.fr"
              className="pl-10"
              autoComplete="email"
            />
          </div>
        </Field>

        <Field label="Mot de passe">
          <div className="relative">
            <Lock className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <Input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="pl-10 pr-11"
              autoComplete="current-password"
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

        {erreur && (
          <p className="text-sm font-medium text-accent bg-accent/10 rounded-xl px-4 py-2.5">
            {erreur}
          </p>
        )}

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-muted cursor-pointer">
            <input type="checkbox" className="size-4 rounded accent-primary" />
            Se souvenir de moi
          </label>
          <Link href="/mot-de-passe-oublie" className="font-semibold text-accent hover:text-accent transition-colors">
            Mot de passe oublié ?
          </Link>
        </div>

        <Button type="submit" className="w-full" size="lg" loading={chargement}>
          Se connecter
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Pas encore de compte ?{" "}
        <Link href="/inscription" className="font-semibold text-accent hover:text-accent transition-colors">
          Créer un compte
        </Link>
      </p>
    </>
  );
}

export default function ConnexionPage() {
  return (
    <Suspense fallback={null}>
      <ConnexionForm />
    </Suspense>
  );
}
