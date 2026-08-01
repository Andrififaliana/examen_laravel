"use client";

import Link from "next/link";
import { Bell, Menu, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { getNotifications } from "@/lib/api";
import type { User } from "@/lib/types";

interface TopbarProps {
  onMenuClick: () => void;
  menuOuvert?: boolean;
}

export function Topbar({ onMenuClick, menuOuvert = false }: TopbarProps) {
  const [user, setUser] = useState<User | null>(null);
  const [nonLues, setNonLues] = useState(0);

  useEffect(() => {
    const raw = localStorage.getItem("user");
    if (raw) {
      try {
        // Hydratation depuis le stockage local : lecture uniquement côté client.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setUser(JSON.parse(raw));
      } catch {
        /* données corrompues */
      }
    }
    getNotifications()
      // En mode démo, le mock renvoie toutes les notifications du jeu de données ;
      // avec Laravel, la route /notifications ne renverra que celles de l'utilisateur connecté.
      .then((n) => setNonLues(n.filter((x) => !x.lu).length))
      .catch(() => {});
  }, []);

  return (
    <header className="sticky top-0 z-20 bg-bg-light/85 backdrop-blur-md border-b border-border/60">
      <div className="flex items-center gap-3 px-4 sm:px-6 h-16">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-muted hover:bg-soft hover:text-text transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          aria-label={menuOuvert ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={menuOuvert}
          aria-controls="sidebar"
        >
          <Menu className="size-5" />
        </button>

        {/* Recherche rapide */}
        <form action="/recherche" className="hidden sm:flex flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              name="q"
              type="text"
              aria-label="Rechercher une compétence"
              placeholder="Rechercher une compétence, un expert…"
              className="w-full bg-soft border border-transparent rounded-input pl-10 pr-4 py-2.5 text-sm text-text placeholder-muted/60 outline-none focus:border-primary/40 focus:bg-white focus:ring-2 focus:ring-primary/10 transition-all"
            />
          </div>
        </form>

        <div className="flex-1 sm:hidden" />

        <div className="flex items-center gap-1.5 ml-auto">
          <Link
            href="/notifications"
            className="relative p-2.5 rounded-btn text-muted hover:bg-soft hover:text-text transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            aria-label="Notifications"
          >
            <Bell className="size-5" />
            {nonLues > 0 && (
              <span className="absolute top-1.5 right-1.5 size-4 rounded-full bg-accent text-white text-[10px] font-bold flex items-center justify-center">
                {nonLues}
              </span>
            )}
          </Link>

          {user ? (
            <Link
              href="/profil"
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-btn hover:bg-soft transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <Avatar nom={user.nom} prenom={user.prenom} id={user.id} photo={user.photo} size="sm" />
              <span className="hidden md:block text-sm font-semibold text-text">
                {user.prenom}
              </span>
            </Link>
          ) : (
            <Link href="/connexion" className="btn-primary text-sm">
              Connexion
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
