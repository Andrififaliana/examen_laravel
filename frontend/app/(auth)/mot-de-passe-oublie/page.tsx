"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Mail } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";

export default function MotDePasseOubliePage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [envoye, setEnvoye] = useState(false);
  const [chargement, setChargement] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setChargement(true);
    // Dans le mode démo, on simule l'envoi du lien.
    // Avec Laravel : apiRequest("/mot-de-passe/email", { method: "POST", body: JSON.stringify({ email }) })
    await new Promise((r) => setTimeout(r, 700));
    setChargement(false);
    setEnvoye(true);
  }

  if (envoye) {
    return (
      <div className="text-center animate-fade-in">
        <div className="mx-auto size-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-5">
          <CheckCircle2 className="size-8 text-emerald-600" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-text">Email envoyé !</h1>
        <p className="mt-3 text-sm text-muted leading-relaxed">
          Si un compte existe pour <span className="font-semibold text-text">{email}</span>,
          vous recevrez un lien pour réinitialiser votre mot de passe.
        </p>
        <Button
          variant="outline"
          className="mt-7 w-full"
          onClick={() => router.push("/connexion")}
        >
          Retour à la connexion
        </Button>
      </div>
    );
  }

  return (
    <>
      <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-text">
        Mot de passe oublié ?
      </h1>
      <p className="mt-2 text-muted text-sm leading-relaxed">
        Saisissez votre adresse email et nous vous enverrons un lien pour
        réinitialiser votre mot de passe.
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

        <Button type="submit" className="w-full" size="lg" loading={chargement}>
          Envoyer le lien de réinitialisation
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        <Link href="/connexion" className="font-semibold text-primary hover:text-accent transition-colors">
          ← Retour à la connexion
        </Link>
      </p>
    </>
  );
}
