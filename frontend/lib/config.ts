/**
 * Configuration de l'API.
 *
 * Pour brancher le backend Laravel plus tard :
 * 1. Créer un fichier `.env.local` avec : NEXT_PUBLIC_API_URL=http://localhost:8000
 * 2. Les fonctions de `lib/api.ts` utilisent déjà `fetch` dès que la variable
 *    est définie — il ne reste qu'à décommenter / activer le branchement réel.
 */

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

/**
 * Si `true`, l'application utilise les données de démonstration (mode mock).
 * Par défaut : true — le frontend fonctionne seul, sans backend.
 * Pour brancher Laravel, passer NEXT_PUBLIC_MOCK=false dans `.env.local`.
 */
export const MODE_MOCK = process.env.NEXT_PUBLIC_MOCK !== "false";

/** Délai simulé des appels mock (ms) pour imiter le réseau. */
export const LATENCE_MOCK = 400;

export const CACHE_TAGS = {
  competences: "competences",
  profil: "profil",
  echanges: "echanges",
} as const;
