import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  GraduationCap,
  MessageSquare,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { Footer } from "@/components/layout/footer";
import { Avatar } from "@/components/ui/avatar";

const FONCTIONNALITES = [
  {
    icon: Search,
    titre: "Recherche de compétences",
    texte:
      "Trouvez le bon expert par mot-clé, catégorie, niveau ou type d'offre. Des recommandations personnalisées vous guident.",
  },
  {
    icon: CalendarCheck,
    titre: "Échanges planifiés",
    texte:
      "Envoyez une demande, proposez une date et suivez le cycle de vie de vos échanges : en attente, planifié, en cours, terminé.",
  },
  {
    icon: MessageSquare,
    titre: "Messagerie intégrée",
    texte:
      "Discutez avec vos partenaires d'échange, organisez vos séances et partagez vos réalisations dans la galerie.",
  },
  {
    icon: ShieldCheck,
    titre: "Avis et réputation",
    texte:
      "Chaque échange terminé donne lieu à un avis. La réputation de chaque membre est construite sur la confiance.",
  },
  {
    icon: Sparkles,
    titre: "Profil riche",
    texte:
      "Présentez vos compétences, vos besoins d'apprentissage, vos disponibilités et vos centres d'intérêt.",
  },
  {
    icon: Users,
    titre: "Communauté bienveillante",
    texte:
      "Enseignez ce que vous maîtrisez, apprenez ce qui vous passionne, et développez votre réseau.",
  },
];

const ETAPES = [
  {
    numero: "01",
    titre: "Créez votre profil",
    texte: "Inscrivez-vous, présentez vos compétences et celles que vous souhaitez apprendre.",
  },
  {
    numero: "02",
    titre: "Trouvez votre expert",
    texte: "Recherchez une compétence et parcourez les profils, notes et disponibilités.",
  },
  {
    numero: "03",
    titre: "Échangez vos savoirs",
    texte: "Envoyez une demande, planifiez une séance et discutez via la messagerie.",
  },
  {
    numero: "04",
    titre: "Grandissez ensemble",
    texte: "Partagez vos réalisations, laissez un avis et enrichissez votre réputation.",
  },
];

const TEMOIGNAGES = [
  {
    nom: "Dupont",
    prenom: "Jean",
    id: 1,
    texte:
      "Grâce à SkillSwap, j'ai trouvé un expert Docker qui m'a accompagné de zéro jusqu'au déploiement de mon application. Expérience incroyable !",
    note: 5,
    role: "Développeur — a appris Docker",
  },
  {
    nom: "Lambert",
    prenom: "Marie",
    id: 2,
    texte:
      "J'enseigne Photoshop et j'apprends le développement web. C'est l'équilibre parfait : on donne, on reçoit, et on progresse vraiment.",
    note: 5,
    role: "Graphiste — enseigne Photoshop",
  },
  {
    nom: "Bernard",
    prenom: "Thomas",
    id: 3,
    texte:
      "La messagerie et le suivi des échanges rendent l'organisation simple. Mes sessions d'anglais n'ont jamais été aussi bien préparées.",
    note: 5,
    role: "Professeur d'anglais",
  },
];

export default function Home() {
  return (
    <>
      <PublicHeader />

      {/* ------------------------------ HERO ------------------------------ */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(60% 50% at 80% 10%, rgba(226,112,34,0.10) 0%, transparent 60%), radial-gradient(50% 40% at 10% 20%, rgba(15,23,42,0.06) 0%, transparent 60%)",
          }}
        />
        <div className="container-custom pt-16 pb-20 lg:pt-24 lg:pb-28 text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-semibold animate-fade-in">
            <GraduationCap className="size-4" />
            La communauté du partage de compétences
          </span>

          <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.1] text-balance animate-fade-in animation-delay-100">
            Enseigne ce que tu maîtrises,
            <br />
            <span className="text-accent">apprends ce qui te passionne</span>
          </h1>

          <p className="mt-6 max-w-2xl mx-auto text-lg text-muted animate-fade-in animation-delay-200">
            SkillSwap met en relation des personnes qui veulent partager leurs
            compétences avec celles qui souhaitent les apprendre. Des échanges
            simples, humains et gratuits.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 animate-fade-in animation-delay-300">
            <Link
              href="/recherche"
              className="btn-accent text-base px-7 py-3 inline-flex items-center gap-2"
            >
              Explorer les compétences
              <ArrowRight className="size-4" />
            </Link>
            <Link href="/inscription" className="btn-outline text-base px-7 py-3">
              Rejoindre la communauté
            </Link>
          </div>

          {/* Barre de recherche */}
          <div className="mt-12 max-w-2xl mx-auto">
            <form
              action="/recherche"
              className="flex items-center gap-2 bg-white rounded-2xl shadow-card border border-border/70 p-2 animate-slide-up animation-delay-400"
            >
              <Search className="size-5 text-muted ml-3 shrink-0" />
              <input
                name="q"
                type="text"
                aria-label="Rechercher une compétence"
                placeholder="Que souhaitez-vous apprendre ? (ex : Laravel, Photoshop, anglais…)"
                className="flex-1 bg-transparent outline-none text-sm py-2.5 placeholder-muted/70 min-w-0"
              />
              <button type="submit" className="btn-primary shrink-0">
                Rechercher
              </button>
            </form>
          </div>

          {/* Statistiques */}
          <div className="mt-14 grid grid-cols-3 max-w-lg mx-auto gap-4 animate-fade-in">
            {[
              { valeur: "12 500+", label: "Membres" },
              { valeur: "8 900", label: "Compétences" },
              { valeur: "15 200", label: "Échanges réalisés" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-primary">
                  {s.valeur}
                </p>
                <p className="text-xs sm:text-sm text-muted mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------- FONCTIONNALITÉS -------------------------- */}
      <section id="fonctionnalites" className="py-20 bg-surface/60">
        <div className="container-custom">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-accent font-semibold text-sm uppercase tracking-widest">
              Fonctionnalités
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold">
              Tout ce qu'il faut pour échanger vos savoirs
            </h2>
            <p className="mt-4 text-muted">
              De la recherche d'expert au suivi des échanges, chaque étape est
              pensée pour une expérience fluide.
            </p>
          </div>

          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FONCTIONNALITES.map((f) => (
              <div key={f.titre} className="card-hover p-6 group">
                <div className="size-12 rounded-xl bg-primary/5 text-primary flex items-center justify-center mb-4 transition-colors group-hover:bg-accent group-hover:text-white">
                  <f.icon className="size-6" />
                </div>
                <h3 className="font-display text-lg font-bold">{f.titre}</h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">{f.texte}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------ COMMENT ÇA MARCHE ------------------------ */}
      <section id="comment-ca-marche" className="py-20">
        <div className="container-custom">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-accent font-semibold text-sm uppercase tracking-widest">
              Comment ça marche
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold">
              Quatre étapes vers le savoir
            </h2>
          </div>

          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ETAPES.map((etape) => (
              <div key={etape.numero} className="relative card p-6">
                <span className="font-display text-4xl font-extrabold text-accent/20">
                  {etape.numero}
                </span>
                <h3 className="mt-3 font-display text-lg font-bold">{etape.titre}</h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">{etape.texte}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------- TÉMOIGNAGES ---------------------------- */}
      <section id="temoignages" className="py-20 bg-primary text-white">
        <div className="container-custom">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-accent font-semibold text-sm uppercase tracking-widest">
              Témoignages
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold">
              Ils partagent déjà leurs compétences
            </h2>
          </div>

          <div className="mt-12 grid md:grid-cols-3 gap-5">
            {TEMOIGNAGES.map((t) => (
              <figure key={t.prenom} className="rounded-2xl bg-white/5 border border-white/10 p-6">
                <div className="flex gap-1 text-amber-400 mb-4">
                  {Array.from({ length: t.note }).map((_, i) => (
                    <Star key={i} className="size-4 fill-current" />
                  ))}
                </div>
                <blockquote className="text-sm text-slate-300 leading-relaxed">
                  « {t.texte} »
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <Avatar nom={t.nom} prenom={t.prenom} id={t.id} size="md" />
                  <div>
                    <p className="text-sm font-semibold">
                      {t.prenom} {t.nom}
                    </p>
                    <p className="text-xs text-slate-400">{t.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------- CTA -------------------------------- */}
      <section className="py-20">
        <div className="container-custom">
          <div className="relative overflow-hidden rounded-3xl bg-surface border border-border/60 px-8 py-14 text-center">
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(50% 80% at 50% 0%, rgba(226,112,34,0.12) 0%, transparent 70%)",
              }}
            />
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-balance">
                Prêt à partager vos compétences ?
              </h2>
              <p className="mt-4 text-muted max-w-xl mx-auto">
                Rejoignez la communauté et commencez à enseigner ce que vous
                maîtrisez, dès aujourd'hui.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link href="/inscription" className="btn-accent text-base px-7 py-3">
                  Créer mon compte gratuitement
                </Link>
                <Link href="/recherche" className="btn-outline text-base px-7 py-3">
                  Parcourir sans compte
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
