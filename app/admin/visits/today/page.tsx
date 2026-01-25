"use client";

import { useMemo } from "react";
import { getVisitsQuery } from "@/app/queries/visits/visits.queries";
import {
  Loader2,
  Phone,
  Calendar,
  Users,
  UserCheck,
  UserPlus,
  Award,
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

const formatPhone = (phone: string) => {
  if (phone.length !== 11) return phone;
  return `(${phone.slice(0, 2)}) ${phone.slice(2, 7)}-${phone.slice(7)}`;
};

const formatTime = (date: Date | string) => {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
};

const getTodayRange = () => {
  const today = new Date();
  const startDate = new Date(today.setHours(0, 0, 0, 0)).toISOString();
  const endDate = new Date(today.setHours(23, 59, 59, 999)).toISOString();
  return { startDate, endDate };
};

export default function TodayDashboardPage() {
  const { startDate, endDate } = getTodayRange();

  const {
    data: visits,
    isLoading,
    error,
  } = getVisitsQuery({
    startDate,
    endDate,
  });

  // Sort visits alphabetically by visitor name
  const sortedVisits = useMemo(() => {
    if (!visits) return [];
    return [...visits].sort((a, b) =>
      a.visitor.name.localeCompare(b.visitor.name, "pt-BR"),
    );
  }, [visits]);

  // Calculate stats
  const stats = useMemo(() => {
    if (!visits) return { total: 0, first: 0, second: 0, thirdPlus: 0 };

    const first = visits.filter((v) => v.visitNumber === 1).length;
    const second = visits.filter((v) => v.visitNumber === 2).length;
    const thirdPlus = visits.filter((v) => v.visitNumber >= 3).length;

    return {
      total: visits.length,
      first,
      second,
      thirdPlus,
    };
  }, [visits]);

  const todayFormatted = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="p-4 md:p-6 space-y-4 md:space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold">Dashboard</h1>
        <p className="text-xs md:text-sm text-muted-foreground capitalize">
          {todayFormatted}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-xl md:text-2xl font-bold">
              {isLoading ? "-" : stats.total}
            </div>
            <p className="text-xs text-muted-foreground">registradas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4">
            <CardTitle className="text-sm font-medium">1ª Visita</CardTitle>
            <UserPlus className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-xl md:text-2xl font-bold text-blue-600">
              {isLoading ? "-" : stats.first}
            </div>
            <p className="text-xs text-muted-foreground">novos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4">
            <CardTitle className="text-sm font-medium">2ª Visita</CardTitle>
            <UserCheck className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-xl md:text-2xl font-bold text-amber-600">
              {isLoading ? "-" : stats.second}
            </div>
            <p className="text-xs text-muted-foreground">retorno</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4">
            <CardTitle className="text-sm font-medium">3ª+ Visita</CardTitle>
            <Award className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-xl md:text-2xl font-bold text-green-600">
              {isLoading ? "-" : stats.thirdPlus}
            </div>
            <p className="text-xs text-muted-foreground">membros</p>
          </CardContent>
        </Card>
      </div>

      {/* Visits List */}
      <Card className="border-none shadow-none bg-transparent md:border md:shadow-sm md:bg-card">
        <div className="sticky top-12 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 py-2 md:static md:bg-transparent md:p-0">
          <CardHeader className="px-0 md:px-6">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Visitas de Hoje
            </CardTitle>
          </CardHeader>
        </div>
        <CardContent className="px-0 md:px-6">
          {isLoading && (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          )}

          {error && (
            <p className="text-destructive text-center py-8">
              Erro ao carregar visitas: {error.message}
            </p>
          )}

          {!isLoading && !error && sortedVisits.length === 0 && (
            <p className="text-muted-foreground text-center py-8">
              Nenhuma visita registrada hoje.
            </p>
          )}

          {sortedVisits.length > 0 && (
            <>
              {/* Mobile Card Layout */}
              <div className="md:hidden space-y-3">
                {sortedVisits.map((visit) => (
                  <div
                    key={visit.id}
                    className="rounded-lg border bg-card p-4 space-y-2 shadow-sm"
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
                        {visit.visitNumber}ª
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground text-xs">
                        {visit.sticker.name}
                      </span>
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {formatTime(visit.createdAt)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table Layout */}
              <div className="hidden md:block rounded-md border text-card-foreground bg-card">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Visitante</TableHead>
                      <TableHead>Telefone</TableHead>
                      <TableHead className="text-center">Nº Visita</TableHead>
                      <TableHead>Sticker</TableHead>
                      <TableHead>Horário</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedVisits.map((visit) => (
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
                        <TableCell>{visit.sticker.name}</TableCell>
                        <TableCell>
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            {formatTime(visit.createdAt)}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
