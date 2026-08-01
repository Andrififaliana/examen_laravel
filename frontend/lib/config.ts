/**
 * Configuration de l'API.
 *
 * Le frontend communique directement avec le backend Laravel :
 * 1. Définir NEXT_PUBLIC_API_URL (ex : http://localhost:8000/api)
 * 2. Les fonctions de `lib/api.ts` passent toutes par `apiRequest` (fetch).
 */

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

export const CACHE_TAGS = {
  competences: "competences",
  profil: "profil",
  echanges: "echanges",
} as const;
