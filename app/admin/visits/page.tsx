"use client";

import { useState, useMemo } from "react";
import { getGroupedVisitorsQuery } from "@/app/queries/visitors/visitors.queries";
import { VisitorWithStats } from "@/connectobpc/visitors/models/visitor.model";
import {
  Loader2,
  Phone,
  Calendar,
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
} from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { VisitorHistoryDrawer } from "@/components/admin/VisitorHistoryDrawer";

const ITEMS_PER_PAGE = 10;

const formatPhone = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  return phone;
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

const getDefaultDateRange = () => {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 30);
  return {
    startDate: start.toISOString().split("T")[0],
    endDate: end.toISOString().split("T")[0],
  };
};

export default function AdminVisitsPage() {
  const defaultRange = getDefaultDateRange();
  const [startDate, setStartDate] = useState(defaultRange.startDate);
  const [endDate, setEndDate] = useState(defaultRange.endDate);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedVisitorId, setSelectedVisitorId] = useState<string | null>(
    null,
  );

  const {
    data: visitors,
    isLoading,
    error,
  } = getGroupedVisitorsQuery({
    startDate: startDate ? `${startDate}T00:00:00` : undefined,
    endDate: endDate ? `${endDate}T23:59:59` : undefined,
  });

  const selectedVisitor = useMemo(() => {
    return visitors?.find((v) => v.id === selectedVisitorId) || null;
  }, [visitors, selectedVisitorId]);

  // Filter visitors by name or phone
  const filteredVisitors = useMemo(() => {
    if (!visitors) return [];
    if (!searchQuery.trim()) return visitors;

    const query = searchQuery.toLowerCase().replace(/\D/g, "");
    const textQuery = searchQuery.toLowerCase();

    return visitors.filter((visitor) => {
      const nameMatch = visitor.name.toLowerCase().includes(textQuery);
      const phoneMatch = query.length > 0 && visitor.phone.includes(query);
      return nameMatch || phoneMatch;
    });
  }, [visitors, searchQuery]);

  // Pagination
  const totalPages = Math.ceil(filteredVisitors.length / ITEMS_PER_PAGE);
  const paginatedVisitors = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredVisitors.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredVisitors, currentPage]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleViewVisitor = (visitor: VisitorWithStats) => {
    setSelectedVisitorId(visitor.id);
    setDrawerOpen(true);
  };

  return (
    <div className="p-4 md:p-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Visitantes
            </CardTitle>

            {/* Date Range Filter */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="startDate">Data Início</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="endDate">Data Fim</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="search">Buscar</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Nome ou telefone..."
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          )}

          {error && (
            <p className="text-destructive text-center py-8">
              Erro ao carregar visitantes: {error.message}
            </p>
          )}

          {!isLoading && !error && filteredVisitors.length === 0 && (
            <p className="text-muted-foreground text-center py-8">
              {searchQuery
                ? "Nenhum visitante encontrado."
                : "Nenhum visitante no período selecionado."}
            </p>
          )}

          {paginatedVisitors.length > 0 && (
            <>
              {/* Mobile Card Layout */}
              <div className="md:hidden space-y-3">
                {paginatedVisitors.map((visitor) => (
                  <div
                    key={visitor.id}
                    className="rounded-lg border bg-card p-4 space-y-3 cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => handleViewVisitor(visitor)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="min-w-0 flex-1 mr-2">
                        <p
                          className="font-medium truncate"
                          title={visitor.name}
                        >
                          {visitor.name}
                        </p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {formatPhone(visitor.phone)}
                        </p>
                      </div>
                      <span className="inline-flex items-center justify-center rounded-full bg-primary/10 px-2.5 py-1 text-sm font-medium text-primary">
                        {visitor.visitCount}{" "}
                        {visitor.visitCount === 1 ? "visita" : "visitas"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        Última: {formatDate(visitor.lastVisitAt)}
                      </span>
                      <Eye className="h-4 w-4 text-muted-foreground" />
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
                      <TableHead className="text-center">
                        Total de Visitas
                      </TableHead>
                      <TableHead>Última Visita</TableHead>
                      <TableHead className="w-24">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedVisitors.map((visitor) => (
                      <TableRow
                        key={visitor.id}
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => handleViewVisitor(visitor)}
                      >
                        <TableCell className="font-medium">
                          {visitor.name}
                        </TableCell>
                        <TableCell>
                          <span className="flex items-center gap-1">
                            <Phone className="h-3 w-3 text-muted-foreground" />
                            {formatPhone(visitor.phone)}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="inline-flex items-center justify-center rounded-full bg-primary/10 px-2.5 py-1 text-sm font-medium text-primary">
                            {visitor.visitCount}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            {formatDate(visitor.lastVisitAt)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
                  <p className="text-sm text-muted-foreground">
                    Mostrando {(currentPage - 1) * ITEMS_PER_PAGE + 1} a{" "}
                    {Math.min(
                      currentPage * ITEMS_PER_PAGE,
                      filteredVisitors.length,
                    )}{" "}
                    de {filteredVisitors.length} visitantes
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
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

      <VisitorHistoryDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        visitor={selectedVisitor}
      />
    </div>
  );
}
