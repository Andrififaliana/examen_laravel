/**
 * Couche de service — c'est l'interface utilisée par les composants.
 *
 * Chaque fonction appelle le backend Laravel via `apiRequest`.
 * Les endpoints sont alignés sur les routes définies dans `routes/api.php`.
 */

import { apiRequest } from "./api-client";
import type {
  Avis,
  Besoin,
  Categorie,
  CommentairePublication,
  Competence,
  DemandeEchange,
  Disponibilite,
  Echange,
  Favori,
  FluxCompetence,
  Message,
  Notification,
  Publication,
  PublicationGalerie,
  StatsPlateforme,
  TypeReaction,
  User,
  UserProfil,
} from "./types";

/* ------------------------------------------------------------------ */
/* Compétences                                                         */
/* ------------------------------------------------------------------ */

export async function getCompetences(): Promise<Competence[]> {
  return apiRequest<Competence[]>("/competences");
}

export async function getCompetencesUtilisateur(
  userId: number
): Promise<Competence[]> {
  return apiRequest<Competence[]>(`/users/${userId}/competences`);
}

export async function getCompetence(id: number): Promise<Competence> {
  return apiRequest<Competence>(`/competences/${id}`);
}

export async function creerCompetence(
  data: Omit<Competence, "id" | "creeLe">
): Promise<Competence> {
  // Le backend enveloppe la réponse sous la clé `skill` : on dé-enveloppe ici.
  const res = await apiRequest<{ skill: Competence }>("/competences", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return res.skill;
}

export async function supprimerCompetence(id: number): Promise<void> {
  return apiRequest(`/competences/${id}`, { method: "DELETE" });
}

/* ------------------------------------------------------------------ */
/* Catégories                                                          */
/* ------------------------------------------------------------------ */

export async function getCategories(): Promise<Categorie[]> {
  return apiRequest<Categorie[]>("/categories");
}

export async function creerCategorie(
  data: Omit<Categorie, "id">
): Promise<Categorie> {
  return apiRequest<Categorie>("/categories", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function modifierCategorie(
  id: number,
  data: Omit<Categorie, "id">
): Promise<Categorie> {
  return apiRequest<Categorie>(`/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function supprimerCategorie(id: number): Promise<void> {
  return apiRequest(`/categories/${id}`, { method: "DELETE" });
}

/* ------------------------------------------------------------------ */
/* Besoins d'apprentissage                                             */
/* ------------------------------------------------------------------ */

export async function getBesoins(): Promise<Besoin[]> {
  return apiRequest<Besoin[]>("/besoins");
}

/* ------------------------------------------------------------------ */
/* Utilisateurs / Profil                                               */
/* ------------------------------------------------------------------ */

export async function getUtilisateurs(): Promise<User[]> {
  return apiRequest<User[]>("/users");
}

export async function getProfilPublic(userId: number): Promise<UserProfil> {
  return apiRequest<UserProfil>(`/users/${userId}`);
}

export async function modifierUtilisateur(
  id: number,
  data: Partial<Omit<User, "id" | "creeLe">>
): Promise<User> {
  return apiRequest<User>(`/users/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function supprimerUtilisateur(id: number): Promise<void> {
  return apiRequest(`/users/${id}`, { method: "DELETE" });
}

/* ------------------------------------------------------------------ */
/* Demandes d'échange                                                  */
/* ------------------------------------------------------------------ */

export async function getDemandes(): Promise<DemandeEchange[]> {
  return apiRequest<DemandeEchange[]>("/demandes");
}

export async function envoyerDemande(
  data: {
    expertId: number;
    competenceId: number;
    message?: string;
    date?: string | null;
  }
): Promise<Echange> {
  return apiRequest<Echange>("/echanges", {
    method: "POST",
    body: JSON.stringify({
      expertId: data.expertId,
      competenceId: data.competenceId,
      message: data.message ?? null,
      date: data.date ?? null,
      statut: "en_attente",
    }),
  });
}

/* ------------------------------------------------------------------ */
/* Échanges                                                            */
/* ------------------------------------------------------------------ */

export async function getEchanges(): Promise<Echange[]> {
  return apiRequest<Echange[]>("/echanges");
}

export async function getEchange(id: number): Promise<Echange> {
  return apiRequest<Echange>(`/echanges/${id}`);
}

export async function changerStatutEchange(
  id: number,
  statut: Echange["statut"]
): Promise<Echange> {
  return apiRequest<Echange>(`/echanges/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ statut }),
  });
}

/* ------------------------------------------------------------------ */
/* Messagerie                                                          */
/* ------------------------------------------------------------------ */

export async function getMessages(echangeId: number): Promise<Message[]> {
  return apiRequest<Message[]>(`/echanges/${echangeId}/messages`);
}

export async function envoyerMessage(
  echangeId: number,
  contenu: string
): Promise<Message> {
  return apiRequest<Message>(`/echanges/${echangeId}/messages`, {
    method: "POST",
    body: JSON.stringify({ contenu }),
  });
}

/* ------------------------------------------------------------------ */
/* Notifications                                                       */
/* ------------------------------------------------------------------ */

export async function getNotifications(): Promise<Notification[]> {
  return apiRequest<Notification[]>("/notifications");
}

export async function marquerNotificationLue(id: number): Promise<void> {
  return apiRequest(`/notifications/${id}/lue`, { method: "PATCH" });
}

/* ------------------------------------------------------------------ */
/* Avis                                                                */
/* ------------------------------------------------------------------ */

export async function getAvis(): Promise<Avis[]> {
  return apiRequest<Avis[]>("/avis");
}

export async function creerAvis(
  data: Omit<Avis, "id" | "creeLe" | "type">
): Promise<Avis> {
  return apiRequest<Avis>("/avis", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/* ------------------------------------------------------------------ */
/* Galerie                                                             */
/* ------------------------------------------------------------------ */

export async function getPublicationsGalerie(
  echangeId: number
): Promise<PublicationGalerie[]> {
  return apiRequest<PublicationGalerie[]>(`/echanges/${echangeId}/galerie`);
}

/* ------------------------------------------------------------------ */
/* Favoris                                                             */
/* ------------------------------------------------------------------ */

export async function getFavoris(): Promise<Favori[]> {
  return apiRequest<Favori[]>("/favoris");
}

export async function ajouterFavori(expertId: number): Promise<Favori> {
  // Le backend enveloppe la réponse sous la clé `favori` : on dé-enveloppe ici.
  const res = await apiRequest<{ favori: Favori }>("/favoris", {
    method: "POST",
    body: JSON.stringify({ expertId }),
  });
  return res.favori;
}

export async function supprimerFavori(id: number): Promise<void> {
  return apiRequest(`/favoris/${id}`, { method: "DELETE" });
}

/* ------------------------------------------------------------------ */
/* Disponibilités                                                      */
/* ------------------------------------------------------------------ */

export async function getDisponibilites(
  userId: number
): Promise<Disponibilite[]> {
  return apiRequest<Disponibilite[]>(`/users/${userId}/disponibilites`);
}

/* ------------------------------------------------------------------ */
/* Statistiques admin                                                  */
/* ------------------------------------------------------------------ */

export async function getStatsPlateforme(): Promise<StatsPlateforme> {
  return apiRequest<StatsPlateforme>("/admin/stats");
}

/* ------------------------------------------------------------------ */
/* Fil d'actualité (publications, réactions, commentaires)             */
/* ------------------------------------------------------------------ */

export async function getFilActualite(): Promise<Publication[]> {
  return apiRequest<Publication[]>("/publications");
}

export async function publierPublication(
  contenu: string,
  images: File[] = []
): Promise<Publication> {
  if (images.length === 0) {
    return apiRequest<Publication>("/publications", {
      method: "POST",
      body: JSON.stringify({ contenu }),
    });
  }
  const form = new FormData();
  form.append("contenu", contenu);
  images.forEach((fichier) => form.append("images[]", fichier, fichier.name));
  return apiRequest<Publication>("/publications", {
    method: "POST",
    body: form,
  });
}

export async function supprimerPublication(id: number): Promise<void> {
  return apiRequest(`/publications/${id}`, { method: "DELETE" });
}

/** Résultat renvoyé par le basculement d'une réaction. */
export interface ResultatReaction {
  publicationId: number;
  reactionEncourage: number;
  reactionAdore: number;
  maReaction: TypeReaction | null;
}

export async function reagirPublication(
  id: number,
  type: TypeReaction
): Promise<ResultatReaction> {
  return apiRequest<ResultatReaction>(`/publications/${id}/reactions`, {
    method: "POST",
    body: JSON.stringify({ type }),
  });
}

export async function getCommentairesPublication(
  publicationId: number
): Promise<CommentairePublication[]> {
  return apiRequest<CommentairePublication[]>(
    `/publications/${publicationId}/commentaires`
  );
}

export async function commenterPublication(
  publicationId: number,
  contenu: string
): Promise<CommentairePublication> {
  return apiRequest<CommentairePublication>(
    `/publications/${publicationId}/commentaires`,
    { method: "POST", body: JSON.stringify({ contenu }) }
  );
}

export async function supprimerCommentaire(id: number): Promise<void> {
  return apiRequest(`/commentaires/${id}`, { method: "DELETE" });
}

/* ------------------------------------------------------------------ */
/* Fil des compétences à rechercher                                    */
/* ------------------------------------------------------------------ */

export async function getFluxCompetences(): Promise<FluxCompetence[]> {
  return apiRequest<FluxCompetence[]>("/competences/flux");
}
