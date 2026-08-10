/**
 * Types du domaine — modélisés pour correspondre aux modèles Eloquent du futur
 * backend Laravel (chaque interface représente une table / une ressource API).
 */

export type Role = "user" | "admin";

export type Niveau = "Débutant" | "Intermédiaire" | "Expert";

export type TypeCompetence = "offre" | "demande";

export type StatutEchange =
  | "en_attente"
  | "accepte"
  | "planifie"
  | "en_cours"
  | "termine"
  | "annule";

export type StatutBesoin = "en_attente" | "en_cours" | "satisfait" | "annule";

export type StatutDemande =
  | "en_attente"
  | "acceptee"
  | "refusee"
  | "annulee"
  | "reprogrammee";

export type ModeEchange = "presentiel" | "visioconference" | "telephone";

export type TypeNotification =
  | "nouvelle_demande"
  | "demande_acceptee"
  | "demande_refusee"
  | "nouveau_message"
  | "rappel_echange"
  | "nouvel_avis";

export type TypeAvis = "positif" | "neutre" | "negatif";

/** Ressource Utilisateur — table `users` */
export interface User {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  photo: string | null;
  biographie: string;
  localisation: string | null;
  centresInteret: string[];
  role: Role;
  noteMoyenne: number;
  nbAvis: number;
  nbEchanges: number;
  creeLe: string;
  disponible: boolean;
}

/** Ressource Catégorie — table `categories` */
export interface Categorie {
  id: number;
  nom: string;
  description: string;
  icone: string;
}

/** Ressource Compétence — table `competences` */
export interface Competence {
  id: number;
  userId: number;
  categorieId: number;
  nom: string;
  niveau: Niveau;
  type: TypeCompetence;
  description: string;
  disponibilite: string | null;
  creeLe: string;
}

/** Ressource Besoin d'apprentissage — table `besoins` */
export interface Besoin {
  id: number;
  userId: number;
  competenceId: number;
  /** Nom de la compétence visée (jointure côté serveur via learning_needs.skill_id). */
  competenceNom: string;
  objectif: string;
  niveauActuel: Niveau;
  niveauSouhaite: Niveau;
  statut: StatutBesoin;
  creeLe: string;
}

/** Ressource Demande d'échange — table `demandes_echange` */
export interface DemandeEchange {
  id: number;
  demandeurId: number;
  expertId: number;
  competenceId: number;
  message: string;
  dateProposee: string | null;
  statut: StatutDemande;
  creeLe: string;
}

/** Ressource Échange — table `echanges` */
export interface Echange {
  id: number;
  demandeurId: number;
  expertId: number;
  competenceId: number;
  date: string;
  heure: string;
  mode: ModeEchange;
  statut: StatutEchange;
  creeLe: string;
}

/** Ressource Message — table `messages` */
export interface Message {
  id: number;
  echangeId: number;
  expediteurId: number;
  contenu: string;
  lu: boolean;
  creeLe: string;
}

/** Ressource Notification — table `notifications` */
export interface Notification {
  id: number;
  userId: number;
  type: TypeNotification;
  message: string;
  lu: boolean;
  creeLe: string;
}

/** Ressource Avis — table `avis` */
export interface Avis {
  id: number;
  auteurId: number;
  utilisateurNoteId: number;
  echangeId: number;
  note: number; // 1 à 5
  commentaire: string;
  type: TypeAvis;
  creeLe: string;
}

/** Ressource Publication de la galerie d'un échange — table `publications_galerie` */
export interface PublicationGalerie {
  id: number;
  echangeId: number;
  auteurId: number;
  imageUrl: string;
  description: string;
  publieLe: string;
}

/** Ressource Favori — table `favoris` */
export interface Favori {
  id: number;
  userId: number;
  expertId: number;
  /** Expert favori embarqué par l'API (relation favoris.expert_id → users.id). */
  expert: User | null;
  creeLe: string;
}

/** Ressource Disponibilité — table `disponibilites` */
export interface Disponibilite {
  id: number;
  userId: number;
  jour: string;
  creneaux: string[];
}

/** Statistiques générales renvoyées par le tableau de bord admin */
export interface StatsPlateforme {
  nbUtilisateurs: number;
  nbCompetences: number;
  nbCategories: number;
  nbEchanges: number;
  nbEchangesTermines: number;
  noteMoyenne: number;
  categoriesPopulaires: { nom: string; count: number }[];
  echangesParStatut: { statut: StatutEchange; count: number }[];
}

/** Payload d'inscription */
export interface RegisterPayload {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  passwordConfirmation: string;
}

/** Payload de connexion */
export interface LoginPayload {
  email: string;
  password: string;
}

/** Utilisateur enrichi avec ses relations (utilisé dans le profil public) */
export interface UserProfil extends User {
  competences: Competence[];
  besoins: Besoin[];
  avisRecus: Avis[];
}

/** Réaction possible sur une publication — table `publication_reactions` */
export type TypeReaction = "encourager" | "adorer";

/** Auteur embarqué dans une publication / un commentaire (extrait du profil). */
export interface AuteurPublication {
  id: number;
  nom: string;
  prenom: string;
  photo: string | null;
}

/** Image jointe à une publication du fil. */
export interface PublicationImage {
  id: number;
  url: string;
  position: number;
}

/** Publication du fil d'actualité — table `publications` */
export interface Publication {
  id: number;
  auteur: AuteurPublication;
  contenu: string;
  reactionEncourage: number;
  reactionAdore: number;
  maReaction: TypeReaction | null;
  nbCommentaires: number;
  creeLe: string;
  images: PublicationImage[];
}

/** Commentaire d'une publication — table `publication_comments` */
export interface CommentairePublication {
  id: number;
  publicationId: number;
  auteur: AuteurPublication;
  contenu: string;
  creeLe: string;
}

/** Compétence du fil « compétences à rechercher » (auteur embarqué). */
export interface FluxCompetence {
  id: number;
  auteur: AuteurPublication;
  categorieId: number;
  categorie: string;
  nom: string;
  niveau: Niveau;
  type: TypeCompetence;
  creeLe: string;
}
