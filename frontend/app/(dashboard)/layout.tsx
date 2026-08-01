"use client";

import { useState } from "react";
import { AuthProvider } from "@/contexts/auth-context";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [menuOuvert, setMenuOuvert] = useState(false);

  return (
    <AuthProvider>
      <div className="min-h-screen flex bg-bg-light">
        <Sidebar open={menuOuvert} onClose={() => setMenuOuvert(false)} />
        <div className="flex-1 flex flex-col min-w-0">
          <Topbar onMenuClick={() => setMenuOuvert(true)} menuOuvert={menuOuvert} />
          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8">{children}</main>
        </div>
      </div>
    </AuthProvider>
  );
}
