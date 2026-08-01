import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  sm: "text-lg",
  md: "text-xl",
  lg: "text-2xl",
};

export function Logo({ size = "md", className }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-display font-extrabold text-primary", sizes[size], className)}>
      <span className="size-8 rounded-xl bg-primary flex items-center justify-center">
        <GraduationCap className="size-5 text-white" />
      </span>
      Skill<span className="text-accent">Swap</span>
    </span>
  );
}
