/**
 * Configuration de l'API.
 *
 * Le frontend communique directement avec le backend Laravel :
 * 1. Définir NEXT_PUBLIC_API_URL (ex : http://localhost:8000/api)
 * 2. Les fonctions de `lib/api.ts` passent toutes par `apiRequest` (fetch).
 */

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

/**
 * URL de l'API utilisée côté serveur (server components, pré-rendu).
 * En conteneurisé, localhost ne pointe pas vers le backend : docker-compose
 * surcharge cette valeur avec http://backend:80/api (réseau interne).
 * En natif, on retombe sur API_URL (localhost:8000).
 */
export const API_URL_INTERNE = process.env.API_URL_INTERNE ?? API_URL;

export const CACHE_TAGS = {
  competences: "competences",
  profil: "profil",
  echanges: "echanges",
} as const;
