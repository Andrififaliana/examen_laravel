/** Fusionne des classes CSS (simplifié, sans dépendance externe). */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

/** Formate une date ISO en français, ex : « 12 juil. 2026 » */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

/** Formate une date + heure en français */
export function formatDateHeure(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

/** Durée relative en français, ex : « il y a 5 min », « il y a 3 j » */
export function tempsRelatif(iso: string): string {
  const temps = new Date(iso).getTime();
  if (!Number.isFinite(temps)) return "";
  const diff = Date.now() - temps;
  if (diff < 60_000) return "à l'instant";
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 60) return `il y a ${minutes} min`;
  const heures = Math.floor(minutes / 60);
  if (heures < 24) return `il y a ${heures} h`;
  const jours = Math.floor(heures / 24);
  if (jours < 30) return `il y a ${jours} j`;
  const mois = Math.floor(jours / 30);
  if (mois < 12) return `il y a ${mois} mois`;
  return `il y a ${Math.floor(mois / 12)} an(s)`;
}

/** Initiales d'un utilisateur, ex : « JD » pour Jean Dupont */
export function initiales(nom: string, prenom: string): string {
  const p = prenom?.charAt(0) ?? "";
  const n = nom?.charAt(0) ?? "";
  return (p + n).toUpperCase() || "?";
}

/** Couleur de fond (dégradé) déterministe à partir d'un identifiant */
export function couleurAvatar(id: number): string {
  const palettes = [
    "from-slate-800 to-slate-600",
    "from-orange-500 to-amber-600",
    "from-indigo-500 to-violet-600",
    "from-emerald-500 to-teal-600",
    "from-rose-500 to-pink-600",
    "from-sky-500 to-blue-600",
  ];
  return palettes[id % palettes.length];
}

/** Affiche une note sur 5 avec une décimale, ex : 4,9 */
export function formatNote(note: number | null | undefined): string {
  const n = typeof note === "number" && Number.isFinite(note) ? note : 0;
  return n.toLocaleString("fr-FR", { minimumFractionDigits: 1 });
}

/** Nom complet prénom + nom */
export function nomComplet(user: { nom?: string; prenom?: string }): string {
  return `${user.prenom ?? ""} ${user.nom ?? ""}`.trim() || "Utilisateur";
}

/** Génère une date ISO décalée de `jours` par rapport à maintenant */
export function dateIlYa(jours: number): string {
  return new Date(Date.now() - jours * 24 * 60 * 60 * 1000).toISOString();
}

/** Génère une date ISO future décalée de `jours` */
export function dateDans(jours: number): string {
  return new Date(Date.now() + jours * 24 * 60 * 60 * 1000).toISOString();
}
