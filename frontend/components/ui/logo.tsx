import Image from "next/image";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  /** "dark" = à poser sur fond sombre (footer) */
  variant?: "light" | "dark";
  className?: string;
}

/** Hauteur d'affichage du logo (image 2:1) */
const heights = {
  sm: 22,
  md: 30,
  lg: 40,
};

export function Logo({ size = "md", variant = "light", className }: LogoProps) {
  const dark = variant === "dark";
  return (
    <span className={cn("inline-flex items-center shrink-0", className)}>
      <Image
        src="/logos/zarao_logo.png"
        alt="Zarao"
        width={1774}
        height={887}
        style={{ height: heights[size] }}
        className={cn(
          "h-auto w-auto object-contain rounded-lg",
          // Sur fond clair, on pose le logo (fond navy) dans une pastille
          // légèrement arrondie pour un rendu net et assumé.
          !dark && "ring-1 ring-border/50"
        )}
      />
    </span>
  );
}
