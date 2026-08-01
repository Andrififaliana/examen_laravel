"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, FolderKanban, MessageSquare, Star, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const ONGLETS = [
  { href: "/admin", label: "Vue d'ensemble", icon: BarChart3 },
  { href: "/admin/utilisateurs", label: "Utilisateurs", icon: Users },
  { href: "/admin/categories", label: "Catégories", icon: FolderKanban },
  { href: "/admin/echanges", label: "Échanges", icon: MessageSquare },
  { href: "/admin/avis", label: "Avis", icon: Star },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-2 overflow-x-auto pb-1">
      {ONGLETS.map((o) => {
        const actif = o.href === "/admin" ? pathname === "/admin" : pathname.startsWith(o.href);
        return (
          <Link
            key={o.href}
            href={o.href}
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2 rounded-btn text-sm font-semibold whitespace-nowrap transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
              actif
                ? "bg-primary text-white shadow-primary"
                : "text-muted bg-soft hover:bg-surface hover:text-text"
            )}
          >
            <o.icon className="size-4" />
            {o.label}
          </Link>
        );
      })}
    </nav>
  );
}
