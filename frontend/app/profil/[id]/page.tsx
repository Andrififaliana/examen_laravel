import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarCheck, CalendarClock, MapPin, MessageSquare, ShieldCheck, Star } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { Footer } from "@/components/layout/footer";
import { Avatar } from "@/components/ui/avatar";
import { Badge, BadgeNiveau } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { Rating } from "@/components/ui/rating";
import { getProfilPublic } from "@/lib/api";
import { STATUT_BESOIN_LABELS } from "@/lib/constants";
import { nomComplet, tempsRelatif } from "@/lib/utils";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProfilPublicPage({ params }: PageProps) {
  const { id } = await params;
  const userId = Number(id);
  if (Number.isNaN(userId)) notFound();

  const profil = await getProfilPublic(userId);
  if (!profil) notFound();

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />

      <section className="bg-primary text-white">
        <div className="container-custom py-10">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            <Avatar nom={profil.nom} prenom={profil.prenom} id={profil.id} photo={profil.photo} size="xl" />
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-3 flex-wrap">
                {nomComplet(profil)}
                {profil.disponible && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-400/10 rounded-full px-3 py-1">
                    <span className="size-1.5 rounded-full bg-emerald-300 animate-pulse" />
                    Disponible
                  </span>
                )}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-300">
                {profil.localisation && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-4" />
                    {profil.localisation}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Star className="size-4 text-amber-400" />
                  {profil.noteMoyenne.toLocaleString("fr-FR", { minimumFractionDigits: 1 })}/5
                </span>
                <span>· {profil.nbAvis} avis</span>
                <span>· {profil.nbEchanges} échanges</span>
                <span>· Membre depuis {new Date(profil.creeLe).getFullYear()}</span>
              </div>
            </div>
            <Link href={`/echanges/nouveau?expert=${profil.id}`} className="btn-accent inline-flex items-center gap-2 shrink-0">
              <MessageSquare className="size-4" />
              Demander un échange
            </Link>
          </div>
        </div>
      </section>

      <section className="container-custom py-10 flex-1">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Colonne principale */}
          <div className="lg:col-span-2 space-y-6">
            {profil.biographie && (
              <Card>
                <CardHeader title="À propos" />
                <p className="text-sm text-muted leading-relaxed">{profil.biographie}</p>
              </Card>
            )}

            <Card>
              <CardHeader
                title="Compétences proposées"
                subtitle="Ce que cette personne peut enseigner"
              />
              {profil.competences.filter((c) => c.type === "offre").length === 0 ? (
                <p className="text-sm text-muted py-3">Aucune compétence proposée.</p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {profil.competences
                    .filter((c) => c.type === "offre")
                    .map((c) => (
                      <div key={c.id} className="p-4 rounded-xl border border-border/60 bg-bg-light">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-display font-bold text-text">{c.nom}</h4>
                          <BadgeNiveau niveau={c.niveau} />
                        </div>
                        <p className="text-xs text-muted mt-1.5 leading-relaxed line-clamp-2">
                          {c.description}
                        </p>
                        {c.disponibilite && (
                          <p className="text-xs text-primary/70 mt-2 inline-flex items-center gap-1"><CalendarClock className="size-3.5" /> {c.disponibilite}</p>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </Card>

            <Card>
              <CardHeader
                title="Compétences recherchées"
                subtitle="Ce que cette personne souhaite apprendre"
              />
              {profil.competences.filter((c) => c.type === "demande").length === 0 ? (
                <p className="text-sm text-muted py-3">Aucune compétence recherchée.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {profil.competences
                    .filter((c) => c.type === "demande")
                    .map((c) => (
                      <span key={c.id} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-accent/10 border border-accent/20 text-sm font-medium text-text">
                        {c.nom}
                        <BadgeNiveau niveau={c.niveau} />
                      </span>
                    ))}
                </div>
              )}
            </Card>

            <Card>
              <CardHeader title="Avis reçus" subtitle={`${profil.avisRecus.length} avis`} />
              {profil.avisRecus.length === 0 ? (
                <p className="text-sm text-muted py-3">
                  Aucun avis pour le moment. Cette personne n'a pas encore réalisé d'échange.
                </p>
              ) : (
                <div className="space-y-4">
                  {profil.avisRecus.map((avis) => {
                    return (
                      <div key={avis.id} className="p-4 rounded-xl bg-bg-light border border-border/60">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <Rating note={avis.note} size="sm" showValue={false} />
                          <span className="text-xs text-muted">{tempsRelatif(avis.creeLe)}</span>
                        </div>
                        <p className="text-sm text-muted leading-relaxed">« {avis.commentaire} »</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </div>

          {/* Colonne latérale */}
          <div className="space-y-6">
            <Card className="bg-primary text-white border-0">
              <CardHeader title="Réputation" />
              <div className="flex items-center justify-between">
                <Rating note={profil.noteMoyenne} size="lg" />
                <span className="font-display text-3xl font-bold">
                  {profil.noteMoyenne.toLocaleString("fr-FR", { minimumFractionDigits: 1 })}
                </span>
              </div>
              <div className="mt-5 space-y-3">
                {[
                  { icon: Star, label: "Note moyenne", valeur: `${profil.noteMoyenne.toLocaleString("fr-FR", { minimumFractionDigits: 1 })} / 5` },
                  { icon: MessageSquare, label: "Avis reçus", valeur: String(profil.nbAvis) },
                  { icon: CalendarCheck, label: "Échanges terminés", valeur: String(profil.nbEchanges) },
                ].map((s) => (
                  <div key={s.label} className="flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-2 text-slate-300">
                      <s.icon className="size-4 text-accent" />
                      {s.label}
                    </span>
                    <span className="font-bold">{s.valeur}</span>
                  </div>
                ))}
              </div>
            </Card>

            {profil.besoins.length > 0 && (
              <Card>
                <CardHeader title="Besoins d'apprentissage" />
                <div className="space-y-3">
                  {profil.besoins.map((b) => (
                    <div key={b.id} className="p-3 rounded-xl bg-bg-light border border-border/60">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-text">
                          {profil.competences.find((c) => c.id === b.competenceId)?.nom ?? "Compétence"}
                        </p>
                        <Badge tone="accent">{STATUT_BESOIN_LABELS[b.statut]}</Badge>
                      </div>
                      <p className="text-xs text-muted mt-1.5 leading-relaxed">{b.objectif}</p>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            <Card>
              <CardHeader title="Centres d'intérêt" />
              <div className="flex flex-wrap gap-1.5">
                {profil.centresInteret.map((c) => (
                  <span key={c} className="px-3 py-1.5 rounded-full bg-soft text-sm text-muted font-medium">
                    {c}
                  </span>
                ))}
              </div>
            </Card>

            <Card className="border-dashed border-2 border-accent/30 bg-accent/5">
              <div className="flex items-start gap-3">
                <div className="size-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center shrink-0">
                  <ShieldCheck className="size-5" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-text">
                    Échangez en toute confiance
                  </p>
                  <p className="text-xs text-muted mt-1 leading-relaxed">
                    La réputation est basée sur les avis des membres après chaque échange terminé.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
