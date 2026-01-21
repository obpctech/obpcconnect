"use client";

import { useAuth } from "@/components/providers/auth-provider";
import { VisitorForm } from "@/components/visitors/VisitorForm";
import { AppHeader } from "@/components/layout/AppHeader";
import { Loader2 } from "lucide-react";
import { redirect } from "next/navigation";

const RegisterPage = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    redirect("/login");
  }

  return (
    <>
      <AppHeader />
      <div className="flex-1 p-3 pt-14 pb-4">
        <div className="max-w-md mx-auto pt-2">
          <VisitorForm />
        </div>
      </div>
    </>
  );
};

export default RegisterPage;
