"use client";

import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { Navbar } from "@/components/layout/Navbar";

interface AppLayoutProps {
  children: ReactNode;
}

export const AppLayout = ({ children }: AppLayoutProps) => {
  const { user } = useAuth();
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {user && <Navbar />}
      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
};
