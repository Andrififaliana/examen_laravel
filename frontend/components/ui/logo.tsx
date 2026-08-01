import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  /** "dark" = à poser sur fond sombre (footer) */
  variant?: "light" | "dark";
  className?: string;
}

const sizes = {
  sm: "text-lg",
  md: "text-xl",
  lg: "text-2xl",
};

export function Logo({ size = "md", variant = "light", className }: LogoProps) {
  const dark = variant === "dark";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-display font-extrabold",
        dark ? "text-white" : "text-primary",
        sizes[size],
        className
      )}
    >
      <span
        className={cn(
          "size-8 rounded-xl flex items-center justify-center shrink-0",
          dark ? "bg-accent" : "bg-primary"
        )}
      >
        <GraduationCap className="size-5 text-white" />
      </span>
      Skill<span className="text-accent">Swap</span>
    </span>
  );
}
