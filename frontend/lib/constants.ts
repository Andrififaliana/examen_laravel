import { Phone, Users, Video, type LucideIcon } from "lucide-react";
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

/** Icônes des modes d'échange (partagées entre toutes les pages échanges) */
export const MODES_ICONES = {
  presentiel: Users,
  visioconference: Video,
  telephone: Phone,
} as const satisfies Record<ModeEchange, LucideIcon>;
