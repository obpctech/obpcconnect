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

export const VisitorHistoryDrawer = ({
  open,
  onOpenChange,
  visitor,
}: VisitorHistoryDrawerProps) => {
  const [isEditing, setIsEditing] = useState(false);
  if (!visitor) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto w-full sm:max-w-md">
        <SheetHeader>
          <div className="flex items-center justify-between pr-8">
            <SheetTitle>Detalhes do Visitante</SheetTitle>
            {!isEditing && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsEditing(true)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
            )}
          </div>
          <SheetDescription>
            Visualize e edite as informações do visitante
          </SheetDescription>
        </SheetHeader>

        <div className="p-4 sm:p-6">
          {isEditing ? (
            <VisitorEditForm
              visitor={visitor}
              onCancel={() => setIsEditing(false)}
              onSuccess={() => setIsEditing(false)}
            />
          ) : (
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-lg">{visitor.name}</h3>
                <div className="flex items-center gap-2 text-muted-foreground mt-1">
                  <Phone className="h-4 w-4" />
                  <span>{formatPhone(visitor.phone)}</span>
                </div>
              </div>

              <div>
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
                          {index + 1}ª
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
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  UpdateVisitorSchema,
  UpdateVisitorInput,
} from "@/connectobpc/visitors/models/visitor.model";
import { useUpdateVisitorMutation } from "@/app/queries/visitors/visitors.queries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";
import { useState } from "react";
import { Pencil, Loader2 } from "lucide-react";

interface VisitorEditFormProps {
  visitor: VisitorWithStats;
  onCancel: () => void;
  onSuccess: () => void;
}

const formatPhoneNumber = (value: string): string => {
  const digits = value.replace(/\D/g, "").slice(0, 11);

  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

const VisitorEditForm = ({
  visitor,
  onCancel,
  onSuccess,
}: VisitorEditFormProps) => {
  const mutation = useUpdateVisitorMutation();

  const form = useForm<UpdateVisitorInput>({
    resolver: zodResolver(UpdateVisitorSchema),
    defaultValues: {
      name: visitor.name,
      phone: formatPhoneNumber(visitor.phone),
    },
  });

  const onSubmit = (data: UpdateVisitorInput) => {
    // Remove formatting from phone before sending
    const cleanData = {
      ...data,
      phone: data.phone?.replace(/\D/g, ""),
    };

    mutation.mutate(
      { id: visitor.id, data: cleanData },
      {
        onSuccess: () => {
          toast.success("Visitante atualizado com sucesso");
          onSuccess();
        },
        onError: (error) => {
          toast.error(error.message);
        },
      },
    );
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Telefone</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  onChange={(e) => {
                    const formatted = formatPhoneNumber(e.target.value);
                    field.onChange(formatted);
                  }}
                  maxLength={15}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Salvar
          </Button>
        </div>
      </form>
    </Form>
  );
};
