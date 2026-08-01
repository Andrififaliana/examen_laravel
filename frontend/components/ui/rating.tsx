import { Star, StarHalf } from "lucide-react";
import { cn, formatNote } from "@/lib/utils";

interface RatingProps {
  note: number | null | undefined;
  nbAvis?: number;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
  className?: string;
}

const sizes = { sm: "size-3.5", md: "size-4", lg: "size-5" };

/** Affichage d'une note avec étoiles */
export function Rating({ note = 0, nbAvis, size = "md", showValue = true, className }: RatingProps) {
  const noteSafe = typeof note === "number" && Number.isFinite(note) ? note : 0;
  const full = Math.floor(noteSafe);
  const hasHalf = noteSafe - full >= 0.25 && noteSafe - full < 0.75;
  const halfUp = noteSafe - full >= 0.75;

  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <span className="flex items-center gap-0.5 text-accent">
        {Array.from({ length: 5 }).map((_, i) => {
          if (i < full || (i === full && halfUp)) return <Star key={i} className={cn("fill-current", sizes[size])} />;
          if (i === full && hasHalf)
            return <StarHalf key={i} className={cn("fill-current", sizes[size])} />;
          return <Star key={i} className={cn("text-muted", sizes[size])} />;
        })}
      </span>
      {showValue && (
        <span className="text-sm font-semibold text-text">{formatNote(noteSafe)}</span>
      )}
      {nbAvis !== undefined && (
        <span className="text-xs text-muted">({nbAvis} avis)</span>
      )}
    </span>
  );
}

interface RatingInputProps {
  value: number;
  onChange: (value: number) => void;
  size?: "sm" | "md";
}

/** Sélecteur de note interactif (1 à 5) */
export function RatingInput({ value, onChange, size = "md" }: RatingInputProps) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className={cn(
            "transition-transform hover:scale-110 active:scale-95 cursor-pointer",
            n <= value ? "text-accent" : "text-muted"
          )}
          aria-label={`${n} étoile${n > 1 ? "s" : ""}`}
        >
          <Star className={cn("fill-current", size === "md" ? "size-6" : "size-5")} />
        </button>
      ))}
    </div>
  );
}
