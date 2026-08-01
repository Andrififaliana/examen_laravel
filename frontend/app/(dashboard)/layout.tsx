"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [menuOuvert, setMenuOuvert] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-bg-light">
      <Topbar onMenuClick={() => setMenuOuvert(true)} menuOuvert={menuOuvert} />
      <div className="flex flex-1 min-h-0">
        <Sidebar open={menuOuvert} onClose={() => setMenuOuvert(false)} />
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
