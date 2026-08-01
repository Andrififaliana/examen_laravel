import Image from "next/image";
import { cn, couleurAvatar, initiales } from "@/lib/utils";

interface AvatarProps {
  nom: string;
  prenom: string;
  id?: number;
  photo?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizes = {
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-14 text-base",
  xl: "size-20 text-xl",
};

export function Avatar({ nom = "", prenom = "", id = 0, photo, size = "md", className }: AvatarProps) {
  const displayName = `${prenom} ${nom}`.trim() || "Utilisateur";
  if (photo) {
    return (
      <Image
        src={photo}
        alt={displayName}
        width={80}
        height={80}
        unoptimized
        className={cn("rounded-full object-cover shrink-0", sizes[size], className)}
      />
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full shrink-0 font-bold text-white",
        "bg-gradient-to-br select-none",
        couleurAvatar(id),
        sizes[size],
        className
      )}
      aria-label={displayName}
    >
      {initiales(nom, prenom)}
    </span>
  );
}
