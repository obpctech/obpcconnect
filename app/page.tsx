"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";
import { Loader2 } from "lucide-react";

const HomePage = () => {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Check if we have an auth code in the URL (bounce from Supabase)
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    if (code) {
      router.push(`/auth/callback?code=${code}&next=/register`);
      return;
    }

    if (!isLoading) {
      if (user) {
        router.push("/register");
      } else {
        router.push("/login");
      }
    }
  }, [user, isLoading, router]);

  return (
    <div className="flex-1 flex items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
};

export default HomePage;
