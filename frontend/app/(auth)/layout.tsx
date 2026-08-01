import Link from "next/link";
import { ArrowLeft, GraduationCap } from "lucide-react";
import { Logo } from "@/components/ui/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Panneau de marque */}
      <aside className="hidden lg:flex w-[45%] bg-primary text-white flex-col justify-between p-10 relative overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 50% at 80% 10%, rgba(226,112,34,0.25) 0%, transparent 60%), radial-gradient(50% 40% at 10% 90%, rgba(226,112,34,0.12) 0%, transparent 60%)",
          }}
        />
        <div className="relative">
          <Logo size="lg" variant="dark" />
        </div>
        <div className="relative">
          <blockquote className="text-xl font-display font-medium leading-relaxed">
            « J'ai trouvé un expert Laravel en 10 minutes. Deux mois plus tard,
            je déployais ma propre API. »
          </blockquote>
          <div className="mt-6 flex items-center gap-3">
            <span className="size-10 rounded-full bg-accent flex items-center justify-center font-bold">
              ML
            </span>
            <div>
              <p className="text-sm font-semibold">Marie Lambert</p>
              <p className="text-xs text-slate-400">Graphiste — a appris le développement web</p>
            </div>
          </div>
          <div className="mt-10 flex gap-8">
            {[
              { valeur: "12 500+", label: "Membres actifs" },
              { valeur: "15 200", label: "Échanges réalisés" },
              { valeur: "4,8/5", label: "Note moyenne" },
            ].map((s) => (
              <div key={s.label}>
                <p className="font-display text-2xl font-extrabold">{s.valeur}</p>
                <p className="text-xs text-slate-400 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="relative flex items-center gap-2 text-slate-400 text-sm">
          <GraduationCap className="size-4 text-accent" />
          Le savoir se partage
        </div>
      </aside>

      {/* Zone de formulaire */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 bg-bg-light">
        <div className="w-full max-w-md animate-slide-up">
          <div className="lg:hidden mb-8 flex justify-center">
            <Link href="/" aria-label="Accueil">
              <Logo size="lg" />
            </Link>
          </div>
          {children}
          <p className="mt-8 text-center text-sm text-muted">
            <Link href="/" className="inline-flex items-center gap-1.5 hover:text-primary transition-colors">
              <ArrowLeft className="size-4" />
              Retour à l'accueil
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
