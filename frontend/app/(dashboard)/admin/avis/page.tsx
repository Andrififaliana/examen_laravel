"use client";

import { Star, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AdminGuard } from "@/components/admin/admin-guard";
import { AdminNav } from "@/components/admin/admin-nav";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { Rating } from "@/components/ui/rating";
import { getAvis, getUtilisateurs } from "@/lib/api";
import type { Avis, User } from "@/lib/types";
import { nomComplet, tempsRelatif } from "@/lib/utils";

export default function AdminAvisPage() {
  const [avis, setAvis] = useState<Avis[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [aSupprimer, setASupprimer] = useState<Avis | null>(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    Promise.all([getAvis(), getUtilisateurs()])
      .then(([a, u]) => {
        setAvis(a);
        setUsers(u);
      })
      .finally(() => setChargement(false));
  }, []);

  const filtres = useMemo(() => [...avis].sort((a, b) => b.id - a.id), [avis]);
  const utilisateur = (id: number) => users.find((u) => u.id === id);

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
        <h1 className="page-title">Modération des avis</h1>
        <p className="text-muted mt-1">
          {avis.length} avis publiés · La note moyenne de la plateforme est basée sur ces avis.
        </p>
      </div>

      <AdminNav />

      {filtres.length === 0 ? (
        <Card>
          <EmptyState
            icon={Star}
            title="Aucun avis"
            description="Les avis laissés après les échanges apparaîtront ici."
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {filtres.map((a) => {
            const auteur = utilisateur(a.auteurId);
            const note = utilisateur(a.utilisateurNoteId);
            return (
              <Card key={a.id} className="flex flex-col sm:flex-row sm:items-start gap-4 p-5">
                <div className="flex items-center gap-3 shrink-0">
                  {auteur && <Avatar nom={auteur.nom} prenom={auteur.prenom} id={auteur.id} size="md" />}
                  <div>
                    <p className="text-sm font-semibold text-text">
                      {auteur ? nomComplet(auteur) : "Membre supprimé"}
                    </p>
                    <p className="text-xs text-muted">a noté {note ? nomComplet(note) : "—"}</p>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <Rating note={a.note} size="sm" showValue={false} />
                    <span className="text-xs text-muted">{tempsRelatif(a.creeLe)}</span>
                  </div>
                  <p className="text-sm text-muted mt-2 leading-relaxed">« {a.commentaire} »</p>
                </div>
                <button
                  onClick={() => setASupprimer(a)}
                  className="p-2 rounded-lg text-muted hover:text-accent hover:bg-accent/10 transition-colors cursor-pointer shrink-0"
                  aria-label="Supprimer cet avis"
                >
                  <Trash2 className="size-4" />
                </button>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={aSupprimer !== null}
        onClose={() => setASupprimer(null)}
        title="Supprimer l'avis"
      >
        {aSupprimer && (
          <div>
            <p className="text-sm text-muted leading-relaxed">
              Voulez-vous supprimer cet avis ? Cette action est définitive et
              affectera la réputation du membre noté.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setASupprimer(null)}>
                Annuler
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  setAvis((prev) => prev.filter((x) => x.id !== aSupprimer.id));
                  setASupprimer(null);
                }}
              >
                Supprimer l'avis
              </Button>
            </div>
          </div>
        )}
      </Modal>
      </div>
    </AdminGuard>
  );
}
