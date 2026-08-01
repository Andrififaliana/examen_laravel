import type {
  ModeEchange,
  Niveau,
  StatutBesoin,
  StatutDemande,
  StatutEchange,
  TypeCompetence,
} from "./types";

/** Niveaux de maîtrise d'une compétence */
export const NIVEAUX: Niveau[] = ["Débutant", "Intermédiaire", "Expert"];

/** Cycle de vie d'un échange (dans l'ordre) */
export const CYCLE_ECHANGE: StatutEchange[] = [
  "en_attente",
  "accepte",
  "planifie",
  "en_cours",
  "termine",
];

/** Modes de réalisation d'un échange */
export const MODES_ECHANGE: { value: ModeEchange; label: string }[] = [
  { value: "presentiel", label: "Présentiel" },
  { value: "visioconference", label: "Visioconférence" },
  { value: "telephone", label: "Téléphone" },
];

/** Libellés des statuts d'échange */
export const STATUT_ECHANGE_LABELS: Record<StatutEchange, string> = {
  en_attente: "En attente",
  accepte: "Accepté",
  planifie: "Planifié",
  en_cours: "En cours",
  termine: "Terminé",
  annule: "Annulé",
};

/** Libellés des statuts de besoin */
export const STATUT_BESOIN_LABELS: Record<StatutBesoin, string> = {
  en_attente: "En attente",
  en_cours: "En cours",
  satisfait: "Satisfait",
  annule: "Annulé",
};

/** Libellés des statuts de demande d'échange */
export const STATUT_DEMANDE_LABELS: Record<StatutDemande, string> = {
  en_attente: "En attente",
  acceptee: "Acceptée",
  refusee: "Refusée",
  annulee: "Annulée",
  reprogrammee: "Reprogrammée",
};

/** Libellés du type de compétence */
export const TYPE_COMPETENCE_LABELS: Record<TypeCompetence, string> = {
  offre: "Je peux enseigner",
  demande: "Je souhaite apprendre",
};

/** Catégories par défaut (gérées côté admin) */
export const CATEGORIES_DEFAUT = [
  { id: 1, nom: "Informatique", description: "Développement, réseaux, data, IA", icone: "💻" },
  { id: 2, nom: "Design", description: "Graphisme, UI/UX, illustration", icone: "🎨" },
  { id: 3, nom: "Langues", description: "Anglais, espagnol, allemand…", icone: "🗣️" },
  { id: 4, nom: "Cuisine", description: "Cuisine du monde, pâtisserie", icone: "🍳" },
  { id: 5, nom: "Musique", description: "Instruments, théorie, MAO", icone: "🎵" },
  { id: 6, nom: "Marketing", description: "Stratégie, réseaux sociaux, SEO", icone: "📈" },
  { id: 7, nom: "Bureautique", description: "Excel, Word, gestion de projet", icone: "📊" },
  { id: 8, nom: "Sport", description: "Coaching, nutrition, disciplines", icone: "🏃" },
] as const;

/** Jours de la semaine pour les disponibilités */
export const JOURS_SEMAINE = [
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
  "Dimanche",
] as const;
