"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  CalendarClock,
  CheckCheck,
  Mail,
  MessageSquare,
  Star,
  ThumbsDown,
  ThumbsUp,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { getNotifications, marquerNotificationLue } from "@/lib/api";
import type { Notification, TypeNotification } from "@/lib/types";
import { cn, tempsRelatif } from "@/lib/utils";

const iconeType: Record<TypeNotification, LucideIcon> = {
  nouvelle_demande: Mail,
  demande_acceptee: ThumbsUp,
  demande_refusee: ThumbsDown,
  nouveau_message: MessageSquare,
  rappel_echange: CalendarClock,
  nouvel_avis: Star,
};

const toneType: Record<TypeNotification, string> = {
  nouvelle_demande: "bg-accent/10 text-accent",
  demande_acceptee: "bg-soft text-text",
  demande_refusee: "bg-soft text-text",
  nouveau_message: "bg-soft text-text",
  rappel_echange: "bg-accent/10 text-accent",
  nouvel_avis: "bg-soft text-text",
};

export default function NotificationsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    if (!user) return;
    getNotifications()
      .then(setNotifications)
      .finally(() => setChargement(false));
  }, [user]);

  const nonLues = notifications.filter((n) => !n.lu).length;

  async function marquerLue(id: number) {
    await marquerNotificationLue(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, lu: true } : n)));
  }

  async function toutMarquerLue() {
    await Promise.all(notifications.filter((n) => !n.lu).map((n) => marquerNotificationLue(n.id)));
    setNotifications((prev) => prev.map((n) => ({ ...n, lu: true })));
  }

  // Garde-fou : utilisateur non authentifié → redirection (pas de spinner infini).
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/connexion");
    }
  }, [authLoading, user, router]);

  if (authLoading || chargement) {
    return (
      <div className="flex items-center justify-center py-32">
        <span className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="text-muted mt-1">
            {nonLues > 0 ? `${nonLues} notification${nonLues > 1 ? "s" : ""} non lue${nonLues > 1 ? "s" : ""}` : "Vous êtes à jour !"}
          </p>
        </div>
        {nonLues > 0 && (
          <Button variant="outline" size="sm" onClick={toutMarquerLue}>
            <CheckCheck className="size-4" />
            Tout marquer comme lu
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <Card>
          <EmptyState
            icon={Bell}
            title="Aucune notification"
            description="Vous serez informé des demandes d'échange, messages et avis vous concernant."
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => {
            const Icone = iconeType[n.type];
            return (
              <div
                key={n.id}
                role="button"
                tabIndex={0}
                onClick={() => !n.lu && marquerLue(n.id)}
                onKeyDown={(e) => {
                  if (e.key === " " && !n.lu) e.preventDefault();
                  if ((e.key === "Enter" || e.key === " ") && !n.lu) marquerLue(n.id);
                }}
                className={cn(
                  "w-full text-left card p-4 flex items-start gap-4 transition-all cursor-pointer",
                  !n.lu && "border-accent/30 bg-accent/5 hover:bg-accent/10",
                  n.lu && "hover:bg-surface"
                )}
              >
                <div className={cn("size-10 rounded-xl flex items-center justify-center shrink-0", toneType[n.type])}>
                  <Icone className="size-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn("text-sm leading-snug", n.lu ? "text-muted" : "text-text font-medium")}>
                    {n.message}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <p className="text-xs text-muted">{tempsRelatif(n.creeLe)}</p>
                    {!n.lu && <Badge tone="accent">Nouveau</Badge>}
                  </div>
                </div>
                <Link
                  href="/echanges"
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs font-semibold text-accent hover:text-accent transition-colors mt-1 shrink-0"
                >
                  Voir →
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
