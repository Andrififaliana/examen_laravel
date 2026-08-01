import Link from "next/link";
import { Heart } from "lucide-react";
import { Logo } from "@/components/ui/logo";

const COLONNES = [
  {
    titre: "Plateforme",
    liens: [
      { href: "/recherche", label: "Explorer les compétences" },
      { href: "/inscription", label: "Créer un compte" },
      { href: "/connexion", label: "Connexion" },
    ],
  },
  {
    titre: "Catégories",
    liens: [
      { href: "/recherche?categorie=informatique", label: "Informatique" },
      { href: "/recherche?categorie=design", label: "Design" },
      { href: "/recherche?categorie=langues", label: "Langues" },
      { href: "/recherche?categorie=musique", label: "Musique" },
    ],
  },
  {
    titre: "À propos",
    liens: [
      { href: "/#comment-ca-marche", label: "Comment ça marche" },
      { href: "/#fonctionnalites", label: "Fonctionnalités" },
      { href: "/#temoignages", label: "Témoignages" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-card text-text mt-auto border-t border-border/60">
      <div className="container-custom py-12 grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Logo size="md" variant="dark" />
          <p className="mt-3 text-sm text-muted max-w-xs">
            La plateforme collaborative qui permet d'enseigner, d'apprendre et
            d'échanger des compétences dans tous les domaines.
          </p>
        </div>
        {COLONNES.map((col) => (
          <div key={col.titre}>
            <h4 className="font-display text-sm font-bold text-text uppercase tracking-wide mb-3">
              {col.titre}
            </h4>
            <ul className="space-y-2">
              {col.liens.map((lien) => (
                <li key={lien.label}>
                  <Link
                    href={lien.href}
                    className="text-sm text-muted hover:text-text transition-colors"
                  >
                    {lien.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border/60">
        <div className="container-custom py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted">
          <p>© {new Date().getFullYear()} Zarao — Tous droits réservés.</p>
          <p>Fait avec <Heart className="size-3.5 inline text-accent fill-accent" /> pour le partage de compétences.</p>
        </div>
      </div>
    </footer>
  );
}
