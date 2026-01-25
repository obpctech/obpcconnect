"use client";

import { useState, useMemo } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { getVisitsQuery } from "@/app/queries/visits/visits.queries";
import { UserRole } from "@/connectobpc/users/models/user.model";
import {
  Loader2,
  Phone,
  Calendar,
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { redirect } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const ITEMS_PER_PAGE = 10;

const formatPhone = (phone: string) => {
  if (phone.length !== 11) return phone;
  return `(${phone.slice(0, 2)}) ${phone.slice(2, 7)}-${phone.slice(7)}`;
};

const formatDate = (date: Date | string) => {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
};

const VisitsPage = () => {
  const { user, isLoading: authLoading } = useAuth();
  const { data: visits, isLoading: visitsLoading, error } = getVisitsQuery();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Filter visits by name or phone
  const filteredVisits = useMemo(() => {
    if (!visits) return [];
    if (!searchQuery.trim()) return visits;

    const query = searchQuery.toLowerCase().replace(/\D/g, "");
    const textQuery = searchQuery.toLowerCase();

    return visits.filter((visit) => {
      const nameMatch = visit.visitor.name.toLowerCase().includes(textQuery);
      const phoneMatch =
        query.length > 0 && visit.visitor.phone.includes(query);
      return nameMatch || phoneMatch;
    });
  }, [visits, searchQuery]);

  // Pagination
  const totalPages = Math.ceil(filteredVisits.length / ITEMS_PER_PAGE);
  const paginatedVisits = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredVisits.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredVisits, currentPage]);

  // Reset to page 1 when search changes
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  if (authLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    redirect("/login");
  }

  const isAdmin = user.role === UserRole.ADMIN;

  return (
    <div className="flex-1 p-4">
      <div className="max-w-6xl mx-auto">
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Últimas Visitas
              </CardTitle>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nome ou telefone..."
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {visitsLoading && (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            )}

            {error && (
              <p className="text-destructive text-center py-8">
                Erro ao carregar visitas: {error.message}
              </p>
            )}

            {!visitsLoading && !error && filteredVisits.length === 0 && (
              <p className="text-muted-foreground text-center py-8">
                {searchQuery
                  ? "Nenhuma visita encontrada para esta busca."
                  : "Nenhuma visita registrada ainda."}
              </p>
            )}

            {paginatedVisits.length > 0 && (
              <>
                {/* Mobile Card Layout */}
                <div className="md:hidden space-y-3">
                  {paginatedVisits.map((visit) => (
                    <div
                      key={visit.id}
                      className="rounded-lg border bg-card p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between">
                        <div className="min-w-0 flex-1 mr-2">
                          <p
                            className="font-medium truncate"
                            title={visit.visitor.name}
                          >
                            {visit.visitor.name}
                          </p>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {formatPhone(visit.visitor.phone)}
                          </p>
                        </div>
                        <span className="inline-flex items-center justify-center rounded-full bg-primary/10 px-2.5 py-1 text-sm font-medium text-primary">
                          {visit.visitNumber}ª visita
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        {isAdmin && (
                          <span className="text-muted-foreground">
                            Sticker:{" "}
                            <span className="text-foreground">
                              {visit.sticker.name}
                            </span>
                          </span>
                        )}
                        <span className="flex items-center gap-1 text-muted-foreground ml-auto">
                          <Calendar className="h-3 w-3" />
                          {formatDate(visit.createdAt)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table Layout */}
                <div className="hidden md:block rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Visitante</TableHead>
                        <TableHead>Telefone</TableHead>
                        <TableHead className="text-center">Nº Visita</TableHead>
                        {isAdmin && <TableHead>Sticker</TableHead>}
                        <TableHead>Data/Hora</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedVisits.map((visit) => (
                        <TableRow key={visit.id}>
                          <TableCell className="font-medium">
                            {visit.visitor.name}
                          </TableCell>
                          <TableCell>
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3 text-muted-foreground" />
                              {formatPhone(visit.visitor.phone)}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="inline-flex items-center justify-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                              {visit.visitNumber}ª
                            </span>
                          </TableCell>
                          {isAdmin && (
                            <TableCell>{visit.sticker.name}</TableCell>
                          )}
                          <TableCell>
                            <span className="flex items-center gap-1 text-muted-foreground">
                              <Calendar className="h-3 w-3" />
                              {formatDate(visit.createdAt)}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4">
                    <p className="text-sm text-muted-foreground">
                      Mostrando {(currentPage - 1) * ITEMS_PER_PAGE + 1} a{" "}
                      {Math.min(
                        currentPage * ITEMS_PER_PAGE,
                        filteredVisits.length,
                      )}{" "}
                      de {filteredVisits.length} visitas
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setCurrentPage((p) => Math.max(1, p - 1))
                        }
                        disabled={currentPage === 1}
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Anterior
                      </Button>
                      <span className="text-sm text-muted-foreground px-2">
                        {currentPage} / {totalPages}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setCurrentPage((p) => Math.min(totalPages, p + 1))
                        }
                        disabled={currentPage === totalPages}
                      >
                        Próximo
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default VisitsPage;
