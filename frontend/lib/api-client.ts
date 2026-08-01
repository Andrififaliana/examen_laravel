/**
 * Client HTTP utilisé pour communiquer avec le backend Laravel.
 *
 * Toutes les fonctions du service (lib/api.ts) passent par ce client :
 * le jeton d'authentification est envoyé via l'en-tête Authorization.
 */

import { API_URL } from "./config";
import type { LoginPayload, RegisterPayload, User } from "./types";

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

  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  if (res.status === 401) {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/connexion";
    }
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
  return (await res.json()) as T;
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
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
  document.cookie = "role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
}
