/**
 * Couche de service — c'est l'interface utilisée par les composants.
 *
 * Chaque fonction est disponible en deux variantes :
 *  - mock  : renvoie les données de démonstration (développement) ;
 *  - réel  : appelle les routes Laravel via `apiRequest`.
 *
 * Pour brancher le backend Laravel :
 *  1. `cp .env.example .env.local`
 *  2. renseigner NEXT_PUBLIC_API_URL (ex : http://localhost:8000/api)
 *  3. passer NEXT_PUBLIC_MOCK=false
 */

import { apiRequest, mock } from "./api-client";
import { MODE_MOCK } from "./config";
import type {
  Avis,
  Besoin,
  Categorie,
  Competence,
  DemandeEchange,
  Disponibilite,
  Echange,
  Favori,
  Message,
  Notification,
  PublicationGalerie,
  StatsPlateforme,
  User,
  UserProfil,
} from "./types";

/* ------------------------------------------------------------------ */
/* Compétences                                                         */
/* ------------------------------------------------------------------ */

export async function getCompetences(): Promise<Competence[]> {
  if (MODE_MOCK) {
    const { competencesMock } = await import("./mock-data");
    return mock(competencesMock);
  }
  return apiRequest<Competence[]>("/competences");
}

export async function getCompetencesUtilisateur(
  userId: number
): Promise<Competence[]> {
  if (MODE_MOCK) {
    const { competencesMock } = await import("./mock-data");
    return mock(competencesMock.filter((c) => c.userId === userId));
  }
  return apiRequest<Competence[]>(`/users/${userId}/competences`);
}

export async function creerCompetence(
  data: Omit<Competence, "id" | "creeLe">
): Promise<Competence> {
  if (MODE_MOCK) {
    const { competencesMock } = await import("./mock-data");
    const nouvelle: Competence = {
      ...data,
      id: Date.now(),
      creeLe: new Date().toISOString(),
    };
    competencesMock.unshift(nouvelle);
    return mock(nouvelle);
  }
  return apiRequest<Competence>("/competences", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function supprimerCompetence(id: number): Promise<void> {
  if (MODE_MOCK) {
    const { competencesMock } = await import("./mock-data");
    const index = competencesMock.findIndex((c) => c.id === id);
    if (index >= 0) competencesMock.splice(index, 1);
    return mock(undefined);
  }
  return apiRequest(`/competences/${id}`, { method: "DELETE" });
}

/* ------------------------------------------------------------------ */
/* Catégories                                                          */
/* ------------------------------------------------------------------ */

export async function getCategories(): Promise<Categorie[]> {
  if (MODE_MOCK) {
    const { categoriesMock } = await import("./mock-data");
    return mock(categoriesMock);
  }
  return apiRequest<Categorie[]>("/categories");
}

export async function creerCategorie(
  data: Omit<Categorie, "id">
): Promise<Categorie> {
  if (MODE_MOCK) {
    const { categoriesMock } = await import("./mock-data");
    const nouvelle: Categorie = { ...data, id: Date.now() };
    categoriesMock.push(nouvelle);
    return mock(nouvelle);
  }
  return apiRequest<Categorie>("/categories", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function modifierCategorie(
  id: number,
  data: Omit<Categorie, "id">
): Promise<Categorie> {
  if (MODE_MOCK) {
    const { categoriesMock } = await import("./mock-data");
    const index = categoriesMock.findIndex((c) => c.id === id);
    if (index < 0) throw new Error("Catégorie introuvable");
    categoriesMock[index] = { ...categoriesMock[index], ...data };
    return mock(categoriesMock[index]);
  }
  return apiRequest<Categorie>(`/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function supprimerCategorie(id: number): Promise<void> {
  if (MODE_MOCK) {
    const { categoriesMock } = await import("./mock-data");
    const index = categoriesMock.findIndex((c) => c.id === id);
    if (index >= 0) categoriesMock.splice(index, 1);
    return mock(undefined);
  }
  return apiRequest(`/categories/${id}`, { method: "DELETE" });
}

/* ------------------------------------------------------------------ */
/* Besoins d'apprentissage                                             */
/* ------------------------------------------------------------------ */

export async function getBesoins(): Promise<Besoin[]> {
  if (MODE_MOCK) {
    const { besoinsMock } = await import("./mock-data");
    return mock(besoinsMock);
  }
  return apiRequest<Besoin[]>("/besoins");
}

/* ------------------------------------------------------------------ */
/* Utilisateurs / Profil                                               */
/* ------------------------------------------------------------------ */

export async function getUtilisateurs(): Promise<User[]> {
  if (MODE_MOCK) {
    const { usersMock } = await import("./mock-data");
    return mock(usersMock);
  }
  return apiRequest<User[]>("/users");
}

export async function getProfilPublic(userId: number): Promise<UserProfil> {
  if (MODE_MOCK) {
    const { usersMock, competencesMock, besoinsMock, avisMock } =
      await import("./mock-data");
    const user = usersMock.find((u) => u.id === userId) ?? usersMock[0];
    const profil: UserProfil = {
      ...user,
      competences: competencesMock.filter((c) => c.userId === userId),
      besoins: besoinsMock.filter((b) => b.userId === userId),
      avisRecus: avisMock.filter((a) => a.utilisateurNoteId === userId),
    };
    return mock(profil);
  }
  return apiRequest<UserProfil>(`/users/${userId}`);
}

export async function modifierUtilisateur(
  id: number,
  data: Partial<Omit<User, "id" | "creeLe">>
): Promise<User> {
  if (MODE_MOCK) {
    const { usersMock } = await import("./mock-data");
    const index = usersMock.findIndex((u) => u.id === id);
    if (index < 0) throw new Error("Utilisateur introuvable");
    usersMock[index] = { ...usersMock[index], ...data };
    return mock(usersMock[index]);
  }
  return apiRequest<User>(`/users/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function supprimerUtilisateur(id: number): Promise<void> {
  if (MODE_MOCK) {
    const { usersMock } = await import("./mock-data");
    const index = usersMock.findIndex((u) => u.id === id);
    if (index >= 0) usersMock.splice(index, 1);
    return mock(undefined);
  }
  return apiRequest(`/users/${id}`, { method: "DELETE" });
}

/* ------------------------------------------------------------------ */
/* Demandes d'échange                                                  */
/* ------------------------------------------------------------------ */

export async function getDemandes(): Promise<DemandeEchange[]> {
  if (MODE_MOCK) {
    const { demandesMock } = await import("./mock-data");
    return mock(demandesMock);
  }
  return apiRequest<DemandeEchange[]>("/demandes");
}

export async function envoyerDemande(
  data: Omit<DemandeEchange, "id" | "creeLe" | "statut" | "demandeurId">
): Promise<DemandeEchange> {
  if (MODE_MOCK) {
    const { demandesMock, UTILISATEUR_DEMO_ID } = await import("./mock-data");
    const nouvelle: DemandeEchange = {
      ...data,
      id: Date.now(),
      statut: "en_attente",
      demandeurId: UTILISATEUR_DEMO_ID,
      creeLe: new Date().toISOString(),
    };
    demandesMock.unshift(nouvelle);
    return mock(nouvelle);
  }
  return apiRequest<DemandeEchange>("/demandes", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/* ------------------------------------------------------------------ */
/* Échanges                                                            */
/* ------------------------------------------------------------------ */

export async function getEchanges(): Promise<Echange[]> {
  if (MODE_MOCK) {
    const { echangesMock } = await import("./mock-data");
    return mock(echangesMock);
  }
  return apiRequest<Echange[]>("/echanges");
}

export async function getEchange(id: number): Promise<Echange> {
  if (MODE_MOCK) {
    const { echangesMock } = await import("./mock-data");
    const echange = echangesMock.find((e) => e.id === id);
    if (!echange) throw new Error("Échange introuvable");
    return mock(echange);
  }
  return apiRequest<Echange>(`/echanges/${id}`);
}

export async function changerStatutEchange(
  id: number,
  statut: Echange["statut"]
): Promise<Echange> {
  if (MODE_MOCK) {
    const { echangesMock } = await import("./mock-data");
    const echange = echangesMock.find((e) => e.id === id);
    if (echange) echange.statut = statut;
    return mock(echange ?? echangesMock[0]);
  }
  return apiRequest<Echange>(`/echanges/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ statut }),
  });
}

/* ------------------------------------------------------------------ */
/* Messagerie                                                          */
/* ------------------------------------------------------------------ */

export async function getMessages(echangeId: number): Promise<Message[]> {
  if (MODE_MOCK) {
    const { messagesMock } = await import("./mock-data");
    return mock(messagesMock.filter((m) => m.echangeId === echangeId));
  }
  return apiRequest<Message[]>(`/echanges/${echangeId}/messages`);
}

export async function envoyerMessage(
  echangeId: number,
  contenu: string
): Promise<Message> {
  if (MODE_MOCK) {
    const { messagesMock, UTILISATEUR_DEMO_ID } = await import("./mock-data");
    const nouveau: Message = {
      id: Date.now(),
      echangeId,
      expediteurId: UTILISATEUR_DEMO_ID,
      contenu,
      lu: false,
      creeLe: new Date().toISOString(),
    };
    messagesMock.push(nouveau);
    return mock(nouveau);
  }
  return apiRequest<Message>(`/echanges/${echangeId}/messages`, {
    method: "POST",
    body: JSON.stringify({ contenu }),
  });
}

/* ------------------------------------------------------------------ */
/* Notifications                                                       */
/* ------------------------------------------------------------------ */

export async function getNotifications(): Promise<Notification[]> {
  if (MODE_MOCK) {
    const { notificationsMock } = await import("./mock-data");
    return mock(notificationsMock);
  }
  return apiRequest<Notification[]>("/notifications");
}

export async function marquerNotificationLue(id: number): Promise<void> {
  if (MODE_MOCK) {
    const { notificationsMock } = await import("./mock-data");
    const n = notificationsMock.find((x) => x.id === id);
    if (n) n.lu = true;
    return mock(undefined);
  }
  return apiRequest(`/notifications/${id}/lue`, { method: "PATCH" });
}

/* ------------------------------------------------------------------ */
/* Avis                                                                */
/* ------------------------------------------------------------------ */

export async function getAvis(): Promise<Avis[]> {
  if (MODE_MOCK) {
    const { avisMock } = await import("./mock-data");
    return mock(avisMock);
  }
  return apiRequest<Avis[]>("/avis");
}

export async function creerAvis(
  data: Omit<Avis, "id" | "creeLe" | "type">
): Promise<Avis> {
  if (MODE_MOCK) {
    const { avisMock } = await import("./mock-data");
    const nouveau: Avis = {
      ...data,
      id: Date.now(),
      type: data.note >= 4 ? "positif" : data.note === 3 ? "neutre" : "negatif",
      creeLe: new Date().toISOString(),
    };
    avisMock.push(nouveau);
    return mock(nouveau);
  }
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
  if (MODE_MOCK) {
    const { publicationsGalerieMock } = await import("./mock-data");
    return mock(
      publicationsGalerieMock.filter((p) => p.echangeId === echangeId)
    );
  }
  return apiRequest<PublicationGalerie[]>(`/echanges/${echangeId}/galerie`);
}

/* ------------------------------------------------------------------ */
/* Favoris                                                             */
/* ------------------------------------------------------------------ */

export async function getFavoris(): Promise<Favori[]> {
  if (MODE_MOCK) {
    const { favorisMock } = await import("./mock-data");
    return mock(favorisMock);
  }
  return apiRequest<Favori[]>("/favoris");
}

/* ------------------------------------------------------------------ */
/* Disponibilités                                                      */
/* ------------------------------------------------------------------ */

export async function getDisponibilites(
  userId: number
): Promise<Disponibilite[]> {
  if (MODE_MOCK) {
    const { disponibilitesMock } = await import("./mock-data");
    return mock(disponibilitesMock.filter((d) => d.userId === userId));
  }
  return apiRequest<Disponibilite[]>(`/users/${userId}/disponibilites`);
}

/* ------------------------------------------------------------------ */
/* Statistiques admin                                                  */
/* ------------------------------------------------------------------ */

export async function getStatsPlateforme(): Promise<StatsPlateforme> {
  if (MODE_MOCK) {
    const {
      usersMock,
      competencesMock,
      echangesMock,
      categoriesMock,
      avisMock,
    } = await import("./mock-data");
    const termine = echangesMock.filter((e) => e.statut === "termine").length;
    const stats: StatsPlateforme = {
      nbUtilisateurs: usersMock.length,
      nbCompetences: competencesMock.length,
      nbCategories: categoriesMock.length,
      nbEchanges: echangesMock.length,
      nbEchangesTermines: termine,
      noteMoyenne:
        avisMock.reduce((sum, a) => sum + a.note, 0) /
        Math.max(avisMock.length, 1),
      categoriesPopulaires: categoriesMock.slice(0, 5).map((c) => ({
        nom: c.nom,
        count: competencesMock.filter((comp) => comp.categorieId === c.id)
          .length,
      })),
      echangesParStatut: (
        ["en_attente", "accepte", "planifie", "en_cours", "termine", "annule"] as const
      ).map((statut) => ({
        statut,
        count: echangesMock.filter((e) => e.statut === statut).length,
      })),
    };
    return mock(stats);
  }
  return apiRequest<StatsPlateforme>("/admin/stats");
}
