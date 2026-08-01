"use client";

import { Ban, CheckCircle2, Search, ShieldCheck, Trash2, UserRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AdminGuard } from "@/components/admin/admin-guard";
import { AdminNav } from "@/components/admin/admin-nav";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Rating } from "@/components/ui/rating";
import { getUtilisateurs, modifierUtilisateur, supprimerUtilisateur } from "@/lib/api";
import type { User } from "@/lib/types";
import { formatDate, nomComplet } from "@/lib/utils";

export default function AdminUtilisateursPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [recherche, setRecherche] = useState("");
  const [suspendu, setSuspendu] = useState<User | null>(null);
  const [aSupprimer, setASupprimer] = useState<User | null>(null);
  const [chargement, setChargement] = useState(true);
  const [enCours, setEnCours] = useState(false);

  useEffect(() => {
    getUtilisateurs()
      .then(setUsers)
      .finally(() => setChargement(false));
  }, []);

  const filtres = useMemo(() => {
    const terme = recherche.trim().toLowerCase();
    if (!terme) return users;
    return users.filter(
      (u) =>
        u.nom.toLowerCase().includes(terme) ||
        u.prenom.toLowerCase().includes(terme) ||
        u.email.toLowerCase().includes(terme)
    );
  }, [users, recherche]);

  if (chargement) {
    return (
      <div className="flex items-center justify-center py-32">
        <span className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <AdminGuard>
      <div className="space-y-6 animate-fade-in">
        <div>
        <h1 className="page-title">Gestion des utilisateurs</h1>
        <p className="text-muted mt-1">
          {users.length} membres inscrits sur la plateforme.
        </p>
      </div>

      <AdminNav />

      <div className="flex justify-end">
        <div className="relative w-full sm:w-72">
          <Search className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <Input
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher un membre…"
            className="pl-10"
            aria-label="Rechercher un membre"
          />
        </div>
      </div>

      <Card className="p-0! overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/60 bg-surface/50 text-left text-xs uppercase tracking-wider text-muted">
                <th className="px-5 py-3.5 font-semibold">Membre</th>
                <th className="px-5 py-3.5 font-semibold hidden md:table-cell">Rôle</th>
                <th className="px-5 py-3.5 font-semibold hidden lg:table-cell">Inscrit le</th>
                <th className="px-5 py-3.5 font-semibold hidden sm:table-cell">Note</th>
                <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtres.map((u) => (
                <tr key={u.id} className="border-b border-border/40 last:border-0 hover:bg-surface/40 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar nom={u.nom} prenom={u.prenom} id={u.id} photo={u.photo} size="sm" />
                      <div className="min-w-0">
                        <p className="font-semibold text-text truncate">{nomComplet(u)}</p>
                        <p className="text-xs text-muted truncate">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 hidden md:table-cell">
                    {u.role === "admin" ? (
                      <Badge tone="primary">
                        <ShieldCheck className="size-3" /> Admin
                      </Badge>
                    ) : (
                      <Badge tone="muted">Membre</Badge>
                    )}
                  </td>
                  <td className="px-5 py-3.5 hidden lg:table-cell text-muted">
                    {formatDate(u.creeLe)}
                  </td>
                  <td className="px-5 py-3.5 hidden sm:table-cell">
                    <Rating note={u.noteMoyenne} size="sm" showValue={false} />
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      {u.role !== "admin" && (
                        <button
                          onClick={() => setSuspendu(u)}
                          className="p-2 rounded-lg text-muted hover:text-accent hover:bg-accent/10 transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                          title={u.disponible ? "Suspendre" : "Réactiver"}
                          aria-label={u.disponible ? `Suspendre ${nomComplet(u)}` : `Réactiver ${nomComplet(u)}`}
                        >
                          {u.disponible ? <Ban className="size-4" /> : <CheckCircle2 className="size-4" />}
                        </button>
                      )}
                      {u.role !== "admin" && (
                        <button
                          onClick={() => setASupprimer(u)}
                          className="p-2 rounded-lg text-muted hover:text-accent hover:bg-accent/10 transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                          title="Supprimer"
                          aria-label={`Supprimer ${nomComplet(u)}`}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtres.length === 0 && (
          <EmptyState
            icon={UserRound}
            title="Aucun membre trouvé"
            description="Modifiez votre recherche pour afficher d'autres résultats."
          />
        )}
      </Card>

      {/* Modal de confirmation */}
      <Modal
        open={suspendu !== null || aSupprimer !== null}
        onClose={() => {
          setSuspendu(null);
          setASupprimer(null);
        }}
        title={suspendu ? "Suspendre le membre" : "Supprimer le membre"}
      >
        {suspendu && (
          <div>
            <p className="text-sm text-muted leading-relaxed">
              Voulez-vous {suspendu.disponible ? "suspendre" : "réactiver"}{" "}
              <span className="font-semibold text-text">{nomComplet(suspendu)}</span> ?
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setSuspendu(null)}>
                Annuler
              </Button>
              <Button
                variant="danger"
                loading={enCours}
                onClick={async () => {
                  setEnCours(true);
                  try {
                    const maj = await modifierUtilisateur(suspendu.id, {
                      disponible: !suspendu.disponible,
                    });
                    setUsers((prev) =>
                      prev.map((x) => (x.id === maj.id ? maj : x))
                    );
                  } finally {
                    setEnCours(false);
                    setSuspendu(null);
                  }
                }}
              >
                {suspendu.disponible ? "Suspendre" : "Réactiver"}
              </Button>
            </div>
          </div>
        )}
        {aSupprimer && (
          <div>
            <p className="text-sm text-muted leading-relaxed">
              La suppression de{" "}
              <span className="font-semibold text-text">{nomComplet(aSupprimer)}</span>{" "}
              est définitive. Cette action ne peut pas être annulée.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setASupprimer(null)}>
                Annuler
              </Button>
              <Button
                variant="danger"
                loading={enCours}
                onClick={async () => {
                  setEnCours(true);
                  try {
                    await supprimerUtilisateur(aSupprimer.id);
                    setUsers((prev) =>
                      prev.filter((x) => x.id !== aSupprimer.id)
                    );
                  } finally {
                    setEnCours(false);
                    setASupprimer(null);
                  }
                }}
              >
                Supprimer définitivement
              </Button>
            </div>
          </div>
        )}
      </Modal>
      </div>
    </AdminGuard>
  );
}
