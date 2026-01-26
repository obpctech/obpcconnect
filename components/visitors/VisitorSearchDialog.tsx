"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Loader2, User, Phone, Check } from "lucide-react";
import { useDebounce } from "use-debounce";
import { fetchWithAuth } from "@/lib/http/auth-fetch";
import { Visitor } from "@/connectobpc/visitors/models/visitor.model";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface VisitorSearchDialogProps {
  onSelect: (visitor: Visitor) => void;
  trigger?: React.ReactNode;
}

const searchVisitors = async (query: string): Promise<Visitor[]> => {
  if (!query || query.length < 2) return [];

  const response = await fetchWithAuth(
    `/api/visitors/search?q=${encodeURIComponent(query)}`,
  );

  if (!response.ok) {
    throw new Error("Falha ao buscar visitantes");
  }

  return response.json();
};

const formatPhone = (value: string): string => {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

export const VisitorSearchDialog = ({
  onSelect,
  trigger,
}: VisitorSearchDialogProps) => {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch] = useDebounce(searchTerm, 500);

  const { data: visitors, isLoading } = useQuery({
    queryKey: ["visitors", "search", debouncedSearch],
    queryFn: () => searchVisitors(debouncedSearch),
    enabled: debouncedSearch.length >= 2,
  });

  const handleSelect = (visitor: Visitor) => {
    onSelect(visitor);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="icon">
            <Search className="h-4 w-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Buscar Visitante</DialogTitle>
        </DialogHeader>
        <div className="flex items-center space-x-2 border rounded-md px-3">
          <Search className="h-4 w-4 shrink-0 opacity-50" />
          <Input
            className="flex-1 border-0 focus-visible:ring-0 px-0"
            placeholder="Nome ou telefone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {isLoading && <Loader2 className="h-4 w-4 animate-spin opacity-50" />}
        </div>
        <div className="max-h-[300px] overflow-y-auto mt-2">
          {!debouncedSearch && (
            <p className="text-sm text-center text-muted-foreground py-6">
              Digite pelo menos 2 caracteres para buscar.
            </p>
          )}
          {visitors?.length === 0 && debouncedSearch.length >= 2 && (
            <p className="text-sm text-center text-muted-foreground py-6">
              Nenhum visitante encontrado.
            </p>
          )}
          <div className="space-y-2">
            {visitors?.map((visitor) => (
              <div
                key={visitor.id}
                onClick={() => handleSelect(visitor)}
                className="flex items-center justify-between p-2 rounded-lg border hover:bg-accent transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback>
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid gap-0.5">
                    <p className="text-sm font-medium leading-none truncate">
                      {visitor.name}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {formatPhone(visitor.phone)}
                    </p>
                  </div>
                </div>
                <Button size="sm" variant="ghost" className="shrink-0">
                  <Check className="h-4 w-4" />
                  <span className="sr-only">Selecionar</span>
                </Button>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
