"use client";

import { useAuth } from "@/components/providers/auth-provider";
import { UserRole } from "@/connectobpc/users/models/user.model";
import { Loader2 } from "lucide-react";
import { redirect } from "next/navigation";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    redirect("/login");
  }

  if (user.role !== UserRole.ADMIN) {
    redirect("/");
  }

  return <>{children}</>;
}
