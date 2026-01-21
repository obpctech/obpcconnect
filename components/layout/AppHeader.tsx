"use client";

import Link from "next/link";
import { Shield, User, LogOut, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/components/providers/auth-provider";
import { UserRole } from "@/connectobpc/users/models/user.model";

export const AppHeader = () => {
  const { user, signOut } = useAuth();

  if (!user) return null;

  const isAdmin = user.role === UserRole.ADMIN;

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-12 bg-background z-50 flex items-center justify-between px-3">
      <h1 className="text-base font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
        OBPC Connect
      </h1>
      <div className="flex items-center gap-1">
        <Link href="/visits">
          <Button variant="ghost" size="sm" className="h-8 px-2">
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </Button>
        </Link>
        {isAdmin && (
          <Link href="/admin/visits/today">
            <Button variant="ghost" size="sm" className="h-8 px-2">
              <Shield className="h-4 w-4 text-primary" />
            </Button>
          </Link>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full"
            >
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.avatarUrl ?? undefined} />
                <AvatarFallback className="text-xs">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <div className="px-2 py-1.5">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground">
                {isAdmin ? "Admin" : "Sticker"}
              </p>
            </div>
            <DropdownMenuSeparator />
            {isAdmin && (
              <>
                <DropdownMenuItem asChild>
                  <Link href="/admin/visits/today" className="cursor-pointer">
                    <Shield className="mr-2 h-4 w-4" />
                    Área Admin
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuItem asChild>
              <Link href="/profile" className="cursor-pointer">
                <User className="mr-2 h-4 w-4" />
                Perfil
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => signOut()}
              className="cursor-pointer"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};
