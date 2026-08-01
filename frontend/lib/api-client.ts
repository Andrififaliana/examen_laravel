/**
 * Client HTTP utilisé pour communiquer avec le backend Laravel.
 *
 * Toutes les fonctions du service (lib/api.ts) passent par ce client :
 * - en mode mock (NEXT_PUBLIC_MOCK=true), les données de démonstration sont
 *   renvoyées après un délai simulé ;
 * - dès que le backend Laravel est prêt, il suffit de passer
 *   NEXT_PUBLIC_MOCK=false (et définir NEXT_PUBLIC_API_URL) : les mêmes appels
 *   seront alors réalisés en HTTP vers les routes Laravel.
 */

import { API_URL, LATENCE_MOCK, MODE_MOCK } from "./config";
import type { LoginPayload, RegisterPayload, User } from "./types";

/**
 * Réalise un appel HTTP vers le backend Laravel.
 * Le jeton d'authentification (JWT) est envoyé via l'en-tête Authorization.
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

/** Simule une latence réseau puis renvoie la donnée mock. */
export async function mock<T>(data: T): Promise<T> {
  await new Promise((r) => setTimeout(r, LATENCE_MOCK));
  return structuredClone(data);
}

/* ------------------------------------------------------------------ */
/* Authentification — tables `users` / routes Laravel                  */
/* ------------------------------------------------------------------ */

export async function getUtilisateurCourant(): Promise<User> {
  if (MODE_MOCK) {
    const { usersMock, UTILISATEUR_DEMO_ID } = await import("./mock-data");
    return mock(usersMock.find((u) => u.id === UTILISATEUR_DEMO_ID)!);
  }
  return apiRequest<User>("/me");
}

export async function connexion(
  payload: LoginPayload
): Promise<{ token: string; user: User }> {
  if (MODE_MOCK) {
    const { usersMock } = await import("./mock-data");
    const user =
      usersMock.find((u) => u.email === payload.email) ?? usersMock[0];
    return mock({ token: "jeton-demo", user });
  }
  return apiRequest("/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function inscription(
  payload: RegisterPayload
): Promise<{ token: string; user: User }> {
  if (MODE_MOCK) {
    const { usersMock } = await import("./mock-data");
    return mock({
      token: "jeton-demo",
      user: {
        ...usersMock[0],
        email: payload.email,
        prenom: payload.prenom,
        nom: payload.nom,
      },
    });
  }
  return apiRequest("/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function deconnexion(): Promise<void> {
  if (!MODE_MOCK) {
    try {
      await apiRequest("/logout", { method: "POST" });
    } catch {
      /* best effort */
    }
  }
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
}
