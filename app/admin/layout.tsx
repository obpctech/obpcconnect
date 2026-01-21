"use client";

import { useAuth } from "@/components/providers/auth-provider";
import { UserRole } from "@/connectobpc/users/models/user.model";
import { Loader2 } from "lucide-react";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";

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

  return (
    <div className="min-h-screen bg-background">
      <AdminNav />
      {/* Main content area */}
      <main className="md:pl-64 pt-3 md:pt-0 pb-14 md:pb-0">{children}</main>
    </div>
  );
}
