"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/ui/logo";
import { Avatar } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/auth-context";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/fil", label: "Fil d'actualité" },
  { href: "/#fonctionnalites", label: "Fonctionnalités" },
  { href: "/#comment-ca-marche", label: "Comment ça marche" },
  { href: "/#temoignages", label: "Témoignages" },
];

export function PublicHeader() {
  const [open, setOpen] = useState(false);
  const { user, loading } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-bg-light/85 backdrop-blur-md border-b border-border/60">
      <div className="container-custom flex items-center justify-between h-16">
        <Link href="/" aria-label="Accueil Zarao">
          <Logo size="md" />
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-4 py-2 rounded-xl text-sm font-medium text-muted hover:text-text hover:bg-soft transition-all duration-200"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          {loading ? (
            <span className="size-9 rounded-full bg-soft animate-pulse" aria-hidden />
          ) : user ? (
            <Link
              href="/tableau-de-bord"
              className="btn-primary inline-flex items-center gap-2"
            >
              <Avatar
                nom={user.nom}
                prenom={user.prenom}
                id={user.id}
                photo={user.photo}
                size="sm"
              />
              Mon espace
            </Link>
          ) : (
            <>
              <Link href="/connexion" className="btn-ghost">
                Connexion
              </Link>
              <Link href="/inscription" className="btn-primary">
                Créer un compte
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden p-2 rounded-lg text-text hover:bg-soft transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={open}
          aria-controls="menu-mobile"
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {/* Menu mobile */}
      <div
        id="menu-mobile"
        className={cn(
          "md:hidden overflow-hidden transition-all duration-300 bg-bg-light border-b border-border/60",
          open ? "max-h-[24rem]" : "max-h-0 border-b-0"
        )}
      >
        <nav className="container-custom flex flex-col gap-1 py-4">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="px-3 py-2.5 rounded-xl text-sm font-medium text-muted hover:text-text hover:bg-soft transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <div className="flex flex-col gap-2 mt-3">
            {user ? (
              <Link
                href="/tableau-de-bord"
                onClick={() => setOpen(false)}
                className="btn-primary text-center"
              >
                Mon espace
              </Link>
            ) : (
              <>
                <Link
                  href="/connexion"
                  onClick={() => setOpen(false)}
                  className="btn-outline text-center"
                >
                  Connexion
                </Link>
                <Link
                  href="/inscription"
                  onClick={() => setOpen(false)}
                  className="btn-primary text-center"
                >
                  Créer un compte
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
