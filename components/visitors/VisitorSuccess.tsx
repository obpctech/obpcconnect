"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PartyPopper, UserPlus, Award, Calendar } from "lucide-react";
import { Visit } from "@/connectobpc/visits/models/visit.model";

interface VisitorSuccessProps {
  visitorName: string;
  visitCount: number;
  visits: Visit[];
  onReset: () => void;
}

const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
};

export const VisitorSuccess = ({
  visitorName,
  visitCount,
  visits,
  onReset,
}: VisitorSuccessProps) => {
  const isMemberEligible = visitCount >= 3;

  return (
    <Card className="w-full max-w-md mx-auto shadow-lg">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 shadow-lg">
          {isMemberEligible ? (
            <Award className="h-8 w-8 text-white" />
          ) : (
            <PartyPopper className="h-8 w-8 text-white" />
          )}
        </div>
        <CardTitle className="text-xl font-bold">
          {isMemberEligible ? (
            <span className="bg-gradient-to-r from-yellow-500 to-orange-500 bg-clip-text text-transparent">
              Parabéns!
            </span>
          ) : (
            "Visita Registrada!"
          )}
        </CardTitle>
        <CardDescription className="text-base mt-2">
          {isMemberEligible ? (
            <span className="font-medium text-orange-600 dark:text-orange-400">
              Oba! Essa é a {visitCount}º visita de {visitorName}, ele já pode
              virar membro!
            </span>
          ) : (
            <span>
              Essa foi a {visitCount}ª visita de{" "}
              <span className="font-semibold">{visitorName}</span>
            </span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isMemberEligible && (
          <div className="rounded-lg bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20 p-4 text-center border border-yellow-200 dark:border-yellow-800">
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              🎉 Este visitante atingiu {visitCount} visitas e está qualificado
              para se tornar um membro!
            </p>
          </div>
        )}

        {visits.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Histórico de Visitas
            </h4>
            <div className="rounded-lg border bg-muted/50 divide-y">
              {visits.slice(0, 5).map((visit, index) => (
                <div
                  key={visit.id}
                  className="px-3 py-2 flex items-center justify-between text-sm"
                >
                  <span className="font-medium">
                    {visits.length - index}ª visita
                  </span>
                  <span className="text-muted-foreground">
                    {formatDate(visit.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <Button onClick={onReset} className="w-full" size="lg">
          <UserPlus className="mr-2 h-4 w-4" />
          Registrar Nova Visita
        </Button>
      </CardContent>
    </Card>
  );
};
