"use client";

import { useAuth } from "@/components/providers/auth-provider";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { Loader2 } from "lucide-react";
import { redirect } from "next/navigation";

const ProfilePage = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex-1 p-4">
      <div className="max-w-md mx-auto pt-4">
        <ProfileForm />
      </div>
    </div>
  );
};

export default ProfilePage;
