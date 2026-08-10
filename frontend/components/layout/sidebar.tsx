"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarCheck,
  Compass,
  FolderKanban,
  Heart,
  LayoutDashboard,
  MessageSquare,
  Newspaper,
  Target,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/auth-context";

const LIENS_PRINCIPAUX = [
  { href: "/tableau-de-bord", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/fil", label: "Fil d'actualité", icon: Newspaper },
  { href: "/explorer", label: "Explorer", icon: Compass },
  { href: "/competences", label: "Mes compétences", icon: FolderKanban },
  { href: "/besoins", label: "Mes besoins", icon: Target },
  { href: "/echanges", label: "Mes échanges", icon: CalendarCheck },
  { href: "/messages", label: "Messages", icon: MessageSquare, badge: 1 },
  { href: "/favoris", label: "Favoris", icon: Heart },
];

const LIENS_COMPTE = [
  { href: "/profil", label: "Mon profil", icon: UserRound },
];

const LIENS_ADMIN = { href: "/admin", label: "Administration", icon: BarChart3 };

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  const renderLink = (
    href: string,
    label: string,
    icon: LucideIcon,
    badge?: number
  ) => {
    const Icon = icon;
    const actif =
      pathname === href ||
      (href !== "/tableau-de-bord" &&
        href !== "/profil" &&
        pathname.startsWith(href));
    return (
      <Link
        key={href}
        href={href}
        onClick={onClose}
        aria-current={actif ? "page" : undefined}
        className={cn(actif ? "sidebar-link-active" : "sidebar-link")}
      >
        <Icon className="size-5 shrink-0" />
        <span className="flex-1">{label}</span>
        {badge && (
          <span className="size-5 rounded-full bg-accent text-white text-[10px] font-bold flex items-center justify-center">
            {badge}
          </span>
        )}
      </Link>
    );
  };

  return (
    <>
      {/* Overlay mobile */}
      {open && (
        <button
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-label="Fermer le menu"
        />
      )}

      <aside
        id="sidebar"
        className={cn(
          "fixed lg:sticky top-16 z-40 h-[calc(100vh-4rem)] w-64 bg-bg-light border-r border-border/60",
          "flex flex-col shrink-0 transition-transform duration-300 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <nav className="flex flex-col flex-1 min-h-0 overflow-y-auto px-3 py-4">
          {/* Liens principaux — pas de titre « Navigation » : l'icône est parlante. */}
          <div className="space-y-1">
            {LIENS_PRINCIPAUX.map((l) => renderLink(l.href, l.label, l.icon, l.badge))}
          </div>

          {/* Profil / administration, séparés par un trait discret. */}
          <div className="mt-auto pt-3 border-t border-border/60 space-y-1">
            {LIENS_COMPTE.map((l) => renderLink(l.href, l.label, l.icon))}
            {user?.role === "admin" &&
              renderLink(LIENS_ADMIN.href, LIENS_ADMIN.label, LIENS_ADMIN.icon)}
          </div>
        </nav>

      </aside>
    </>
  );
}
