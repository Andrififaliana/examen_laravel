"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";

interface CtaHeroProps {
  avecFleche?: boolean;
}

export function CtaHero({ avecFleche = false }: CtaHeroProps) {
  const { user, loading } = useAuth();

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
      {/* L'exploration est publique : même page pour connectés et visiteurs */}
      <Link
        href="/explorer"
        className="btn-accent text-base px-7 py-3 inline-flex items-center gap-2"
      >
        Explorer les compétences
        {avecFleche && <ArrowRight className="size-4" />}
      </Link>
      {loading ? null : user ? (
        <Link href="/tableau-de-bord" className="btn-outline text-base px-7 py-3">
          Accéder à mon espace
        </Link>
      ) : (
        <Link href="/inscription" className="btn-outline text-base px-7 py-3">
          Rejoindre la communauté
        </Link>
      )}
    </div>
  );
}

export function CtaBas() {
  const { user, loading } = useAuth();

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
      {loading ? null : user ? (
        <Link href="/tableau-de-bord" className="btn-accent text-base px-7 py-3">
          Accéder à mon espace
        </Link>
      ) : (
        <Link href="/inscription" className="btn-accent text-base px-7 py-3">
          Créer mon compte gratuitement
        </Link>
      )}
      <Link
        href="/explorer"
        className="btn-outline text-base px-7 py-3"
      >
        Parcourir sans compte
      </Link>
    </div>
  );
}
