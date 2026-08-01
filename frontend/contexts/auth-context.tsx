"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { effacerSession, getUtilisateurCourant } from "@/lib/api-client";
import type { User } from "@/lib/types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Garantit la présence des champs numériques de l'utilisateur.
 * Un user obsolète (localStorage de l'ère mock, API partielle) peut ne pas
 * contenir noteMoyenne/nbAvis/nbEchanges : on les ramène à 0 par défaut.
 */
function normaliserUtilisateur(u: User): User {
  return {
    ...u,
    noteMoyenne: typeof u.noteMoyenne === "number" ? u.noteMoyenne : 0,
    nbAvis: typeof u.nbAvis === "number" ? u.nbAvis : 0,
    nbEchanges: typeof u.nbEchanges === "number" ? u.nbEchanges : 0,
    centresInteret: Array.isArray(u.centresInteret) ? u.centresInteret : [],
    creeLe: typeof u.creeLe === "string" ? u.creeLe : new Date().toISOString(),
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const setUser = useCallback((u: User | null) => {
    const normalise = u ? normaliserUtilisateur(u) : null;
    setUserState(normalise);
    if (normalise) {
      localStorage.setItem("user", JSON.stringify(normalise));
    } else {
      localStorage.removeItem("user");
    }
  }, []);

  const refresh = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setUserState(null);
      setLoading(false);
      return;
    }
    // Hydratation immédiate depuis le cache localStorage : l'UI affiche le
    // profil sans attendre le réseau, puis /me revalide la session en fond.
    const raw = localStorage.getItem("user");
    if (raw) {
      try {
        setUserState(normaliserUtilisateur(JSON.parse(raw) as User));
        setLoading(false);
      } catch {
        /* cache corrompu : on laisse /me décider */
      }
    }
    try {
      const u = await getUtilisateurCourant();
      const normalise = normaliserUtilisateur(u);
      setUserState(normalise);
      localStorage.setItem("user", JSON.stringify(normalise));
    } catch {
      effacerSession();
      setUserState(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Hydratation de session : appel asynchrone, l'état est mis à jour
    // après le rendu initial (convention du projet).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  return (
    <AuthContext.Provider value={{ user, loading, setUser, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
