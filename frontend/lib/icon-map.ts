import {
  BarChart3,
  CookingPot,
  Folder,
  Hand,
  Heart,
  Laptop,
  Languages,
  Music,
  Palette,
  Rocket,
  CalendarClock,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { createElement } from "react";

const ICON_MAP: Record<string, LucideIcon> = {
  Laptop,
  Palette,
  Languages,
  CookingPot,
  Music,
  TrendingUp,
  BarChart3,
  Rocket,
  Folder,
  Heart,
  Hand,
  CalendarClock,
};

export function getCategorieIcon(name: string): LucideIcon {
  return ICON_MAP[name] ?? Folder;
}

export const CATEGORIE_ICON_OPTIONS = Object.keys(ICON_MAP);

/**
 * Composant d'icône de catégorie — déclaré hors du rendu pour éviter de
 * créer un composant à chaque rendu (règle react-hooks).
 * NB : fichier .ts (pas de JSX), d'où createElement.
 */
export function CategorieIcone({ nom, className }: { nom: string; className?: string }) {
  return createElement(getCategorieIcon(nom), { className });
}
