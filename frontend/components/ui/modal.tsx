"use client";

import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Modal({ open, onClose, title, children, className }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
    >
      <button
        className="absolute inset-0 bg-primary/50 backdrop-blur-sm cursor-pointer"
        onClick={onClose}
        aria-label="Fermer"
      />
      <div
        className={cn(
          "relative w-full max-w-lg bg-bg-light rounded-2xl shadow-primary border border-border/60 p-6 animate-slide-up max-h-[90vh] overflow-y-auto",
          className
        )}
      >
        <div className="flex items-center justify-between mb-4">
          {title && <h3 className="font-display text-lg font-bold text-text">{title}</h3>}
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-muted hover:bg-soft hover:text-text transition-colors cursor-pointer"
            aria-label="Fermer"
          >
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
