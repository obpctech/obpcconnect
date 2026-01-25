"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Users,
  ClipboardList,
  UserPlus,
  LogOut,
  LayoutDashboard,
  Shield,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/providers/auth-provider";
import { UserRole } from "@/connectobpc/users/models/user.model";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const adminItems = [
  { href: "/admin/visits/today", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/visits", label: "Visitantes", icon: ClipboardList },
  { href: "/admin/users", label: "Usuários", icon: Users },
  { href: "/register", label: "Registrar", icon: UserPlus },
];

const stickerItems = [
  { href: "/visits", label: "Visitas", icon: ClipboardList },
  { href: "/register", label: "Registrar", icon: UserPlus },
];

export const UnifiedSidebar = () => {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  const navItems = user?.role === UserRole.ADMIN ? adminItems : stickerItems;

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 border-r bg-card">
        <div className="flex items-center h-16 px-6">
          <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            OBPC Connect
          </h1>
        </div>
        <nav className="flex-1 px-4 py-4 space-y-1">
          {navItems.map((item) => {
            const isActive =
              item.href === "/admin/visits"
                ? pathname === "/admin/visits"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        {/* User section */}
        <div className="p-4 border-t space-y-3">
          <Link
            href="/profile"
            className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted transition-colors"
          >
            <Avatar className="h-8 w-8">
              <AvatarImage src={user?.avatarUrl ?? undefined} />
              <AvatarFallback className="text-xs">
                {user?.name ? getInitials(user.name) : "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground truncate">
                {user?.role === UserRole.ADMIN ? "Admin" : "Sticker"}
              </p>
            </div>
          </Link>
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-muted-foreground"
            onClick={() => signOut()}
          >
            <LogOut className="h-5 w-5" />
            Sair
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-12 bg-background z-50 flex items-center justify-between px-3 border-b">
        <h1 className="text-base font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          OBPC Connect
        </h1>
        <div className="flex items-center gap-1">
          <div className="mr-2">
            {user?.role === UserRole.ADMIN && (
              <Link href="/admin/visits">
                <Button variant="ghost" size="sm" className="h-8 px-2">
                  <ClipboardList className="h-4 w-4 text-muted-foreground" />
                </Button>
              </Link>
            )}
            {user?.role !== UserRole.ADMIN && (
              <Link href="/visits">
                <Button variant="ghost" size="sm" className="h-8 px-2">
                  <ClipboardList className="h-4 w-4 text-muted-foreground" />
                </Button>
              </Link>
            )}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-full"
              >
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user?.avatarUrl ?? undefined} />
                  <AvatarFallback className="text-xs">
                    {user?.name ? getInitials(user.name) : "U"}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <div className="px-2 py-1.5">
                <p className="text-sm font-medium truncate">{user?.name}</p>
                <p className="text-xs text-muted-foreground">
                  {user?.role === UserRole.ADMIN ? "Admin" : "Sticker"}
                </p>
              </div>
              <DropdownMenuSeparator />
              {user?.role === UserRole.ADMIN && (
                <DropdownMenuItem asChild>
                  <Link href="/admin/visits/today" className="cursor-pointer">
                    <Shield className="mr-2 h-4 w-4" />
                    Área Admin
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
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

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-14 border-t bg-background z-50">
        <div className="flex h-full">
          {navItems.map((item) => {
            const isActive =
              item.href === "/admin/visits"
                ? pathname === "/admin/visits"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex-1 flex flex-col items-center justify-center gap-0.5 text-[10px] transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground",
                )}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
};
