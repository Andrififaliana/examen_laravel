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
  Settings,
  Target,
  UserRound,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";

const LIENS_PRINCIPAUX = [
  { href: "/tableau-de-bord", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/recherche", label: "Explorer", icon: Compass },
  { href: "/competences", label: "Mes compétences", icon: FolderKanban },
  { href: "/besoins", label: "Mes besoins", icon: Target },
  { href: "/echanges", label: "Mes échanges", icon: CalendarCheck },
  { href: "/messages", label: "Messages", icon: MessageSquare, badge: 1 },
  { href: "/favoris", label: "Favoris", icon: Heart },
];

const LIENS_COMPTE = [
  { href: "/profil", label: "Mon profil", icon: UserRound },
  { href: "/admin", label: "Administration", icon: BarChart3 },
  { href: "/parametres", label: "Paramètres", icon: Settings },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();

  const renderLink = (
    href: string,
    label: string,
    icon: React.ComponentType<{ className?: string }>,
    badge?: number
  ) => {
    const actif =
      pathname === href || (href !== "/tableau-de-bord" && pathname.startsWith(href));
    return (
      <Link
        key={href}
        href={href}
        onClick={onClose}
        className={cn(actif ? "sidebar-link-active" : "sidebar-link")}
      >
        {(() => {
          const Icon = icon;
          return <Icon className="size-5 shrink-0" />;
        })()}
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
          className="fixed inset-0 z-30 bg-primary/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-label="Fermer le menu"
        />
      )}

      <aside
        className={cn(
          "fixed lg:sticky top-0 z-40 h-screen w-64 bg-bg-light border-r border-border/60",
          "flex flex-col shrink-0 transition-transform duration-300 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="px-5 py-5 border-b border-border/60">
          <Link href="/" onClick={onClose}>
            <Logo size="md" />
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-widest text-muted">
            Navigation
          </p>
          {LIENS_PRINCIPAUX.map((l) => renderLink(l.href, l.label, l.icon, l.badge))}

          <p className="px-3 pt-5 pb-2 text-[11px] font-bold uppercase tracking-widest text-muted">
            Compte
          </p>
          {LIENS_COMPTE.map((l) => renderLink(l.href, l.label, l.icon))}
        </nav>

        <div className="p-4 border-t border-border/60">
          <div className="card p-4 bg-primary text-white border-0">
            <p className="font-display text-sm font-bold">Profil complet ?</p>
            <p className="text-xs text-slate-300 mt-1">
              Ajoutez une biographie et vos compétences pour être trouvé plus
              facilement.
            </p>
            <Link
              href="/profil"
              onClick={onClose}
              className="mt-3 inline-block text-xs font-bold text-accent hover:underline"
            >
              Compléter mon profil →
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
