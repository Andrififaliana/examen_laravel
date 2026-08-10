/**
 * Client HTTP utilisé pour communiquer avec le backend Laravel.
 *
 * Toutes les fonctions du service (lib/api.ts) passent par ce client :
 * le jeton d'authentification est envoyé via l'en-tête Authorization.
 */

import { API_URL, API_URL_INTERNE } from "./config";
import type { LoginPayload, RegisterPayload, User } from "./types";

/**
 * Efface toute trace de session côté client (localStorage + cookies token/role).
 * Centralisé pour éviter les divergences entre le handler 401, la déconnexion
 * et le catch du contexte d'authentification.
 */
export function effacerSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
  document.cookie = "role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
}

/**
 * Réalise un appel HTTP vers le backend Laravel.
 * Le jeton d'authentification est envoyé via l'en-tête Authorization.
 */
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  // Pour FormData (upload de fichiers), on laisse le navigateur poser le
  // Content-Type avec sa « boundary » : l'imposer casserait l'envoi multipart.
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  // Côté serveur (server components) on joint le backend via le réseau Docker ;
  // côté navigateur on garde l'URL publique.
  const baseUrl = typeof window === "undefined" ? API_URL_INTERNE : API_URL;
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  // 401 = session expirée uniquement sur une route protégée avec un token présent
  // (ex. /me, /logout). Sur /login ou /register, un 401 signifie « identifiants
  // invalides » : on laisse passer dans le bloc ci-dessous pour afficher le message
  // du serveur — même si un ancien token traîne encore dans le localStorage.
  const estRouteAuth = path === "/login" || path === "/register";
  if (res.status === 401 && token && !estRouteAuth) {
    effacerSession();
    window.location.href = "/connexion";
    throw new Error("Session expirée");
  }

  if (!res.ok) {
    let message = "Une erreur est survenue";
    try {
      const body = await res.json();
      message = body.message ?? message;
    } catch {
      /* réponse non JSON */
    }
    throw new Error(message);
  }

  if (res.status === 204) return undefined as T;

  const body = await res.json();

  // Filet de sécurité contre l'enveloppe Laravel {"data": [...]} : si le
  // backend renvoie un objet {data: ...} (collection ou ressource simple),
  // on dé-enveloppe pour que le frontend reçoive toujours le tableau/l'objet
  // brut attendu — même si withoutWrapping() n'est pas actif côté serveur.
  if (
    body &&
    typeof body === "object" &&
    !Array.isArray(body) &&
    "data" in body &&
    Object.keys(body).every((k) =>
      ["data", "meta", "links", "jsonapi"].includes(k)
    )
  ) {
    return body.data as T;
  }

  return body as T;
}

/* ------------------------------------------------------------------ */
/* Authentification — tables `users` / routes Laravel                  */
/* ------------------------------------------------------------------ */

export async function getUtilisateurCourant(): Promise<User> {
  return apiRequest<User>("/me");
}

export async function connexion(
  payload: LoginPayload
): Promise<{ token: string; user: User }> {
  return apiRequest("/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function inscription(
  payload: RegisterPayload
): Promise<{ token: string; user: User }> {
  return apiRequest("/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function deconnexion(): Promise<void> {
  try {
    await apiRequest("/logout", { method: "POST" });
  } catch {
    /* best effort */
  }
  effacerSession();
}
