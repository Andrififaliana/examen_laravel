import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Zarao — Partage de compétences",
    template: "%s | Zarao",
  },
  description:
    "Plateforme collaborative d'échange de compétences : enseignez, apprenez et échangez vos connaissances.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
