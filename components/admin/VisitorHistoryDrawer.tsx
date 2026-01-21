"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Calendar, Phone } from "lucide-react";
import { VisitorWithStats } from "@/connectobpc/visitors/models/visitor.model";

interface VisitorHistoryDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  visitor: VisitorWithStats | null;
}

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

export const VisitorHistoryDrawer = ({
  open,
  onOpenChange,
  visitor,
}: VisitorHistoryDrawerProps) => {
  if (!visitor) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{visitor.name}</SheetTitle>
          <SheetDescription className="flex items-center gap-1">
            <Phone className="h-3 w-3" />
            {formatPhone(visitor.phone)}
          </SheetDescription>
        </SheetHeader>

        <div className="px-4 pb-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Histórico de Visitas</h3>
            <span className="text-sm text-muted-foreground">
              {visitor.visitCount}{" "}
              {visitor.visitCount === 1 ? "visita" : "visitas"}
            </span>
          </div>

          <div className="space-y-3">
            {visitor.visits.map((visit, index) => (
              <div
                key={visit.id}
                className="flex items-center justify-between p-3 rounded-lg border bg-card"
              >
                <div className="flex items-center gap-3">
                  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary text-sm font-medium">
                    {visitor.visitCount - index}ª
                  </span>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(visit.createdAt)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
