"use client";

import { ReactNode } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { UnifiedSidebar } from "@/components/layout/UnifiedSidebar";

interface AppLayoutProps {
  children: ReactNode;
}

export const AppLayout = ({ children }: AppLayoutProps) => {
  const { user } = useAuth();

  if (!user) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-dvh bg-background">
      <UnifiedSidebar />
      <main className="md:pl-64 pt-12 md:pt-0 pb-14 md:pb-0">{children}</main>
    </div>
  );
};
