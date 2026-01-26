"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, UserPlus, Check, ChevronsUpDown, Search } from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";
import { getStickersQuery } from "@/app/queries/users/users.queries";
import { registerVisitMutation } from "@/app/queries/visits/visits.queries";
import { UserRole } from "@/connectobpc/users/models/user.model";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { VisitorSuccess } from "./VisitorSuccess";
import { VisitorSearchDialog } from "./VisitorSearchDialog";
import { Visitor } from "@/connectobpc/visitors/models/visitor.model";

const formatPhone = (value: string): string => {
  const digits = value.replace(/\D/g, "").slice(0, 11);

  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

const formSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  phone: z.string().min(14, "Telefone inválido"),
  stickerId: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

import { Visit } from "@/connectobpc/visits/models/visit.model";

interface SuccessData {
  visitorName: string;
  visitCount: number;
  visits: Visit[];
}

export const VisitorForm = () => {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stickerOpen, setStickerOpen] = useState(false);
  const [successData, setSuccessData] = useState<SuccessData | null>(null);

  const isAdmin = user?.role === UserRole.ADMIN;
  const { data: stickers, isLoading: loadingStickers } = getStickersQuery();
  const mutation = registerVisitMutation();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      phone: "",
      stickerId: "",
    },
  });

  const handleReset = () => {
    setSuccessData(null);
    form.reset();
  };

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true);

    try {
      const phone = data.phone.replace(/\D/g, "");

      const result = await mutation.mutateAsync({
        name: data.name,
        phone,
        stickerId: isAdmin ? data.stickerId : undefined,
      });

      setSuccessData({
        visitorName: result.visitorName,
        visitCount: result.visitCount,
        visits: result.visits,
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao registrar visita",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (successData) {
    return (
      <VisitorSuccess
        visitorName={successData.visitorName}
        visitCount={successData.visitCount}
        visits={successData.visits}
        onReset={handleReset}
      />
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto shadow-lg">
      <CardHeader className="text-center">
        <CardTitle className="text-xl font-bold flex items-center justify-center gap-2">
          <UserPlus className="h-5 w-5" />
          Registrar Visita
        </CardTitle>
        <CardDescription className="flex items-center justify-center gap-2">
          <span>Informe os dados do visitante ou</span>
          <VisitorSearchDialog
            onSelect={(visitor: Visitor) => {
              form.setValue("name", visitor.name);
              // Ensure phone is formatted to match schema validation (e.g. (11) 99999-9999)
              const formattedPhone = formatPhone(visitor.phone);
              form.setValue("phone", formattedPhone);
              form.handleSubmit(onSubmit)();
            }}
            trigger={
              <Button
                variant="outline"
                size="sm"
                className="h-7 px-2 gap-2 text-xs"
              >
                <Search className="h-3 w-3" />
                Buscar
              </Button>
            }
          />
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome</FormLabel>
                  <FormControl>
                    <Input placeholder="Nome do visitante" {...field} />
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
                      placeholder="(11) 99999-9999"
                      type="tel"
                      value={field.value}
                      onChange={(e) => {
                        const formatted = formatPhone(e.target.value);
                        field.onChange(formatted);
                      }}
                      onBlur={field.onBlur}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {isAdmin && (
              <FormField
                control={form.control}
                name="stickerId"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Sticker Responsável</FormLabel>
                    <Popover open={stickerOpen} onOpenChange={setStickerOpen}>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={stickerOpen}
                            className={cn(
                              "w-full justify-between h-9",
                              !field.value && "text-muted-foreground",
                            )}
                          >
                            {field.value
                              ? stickers?.find((s) => s.id === field.value)
                                  ?.name
                              : "Selecione um sticker..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent
                        className="!w-[var(--radix-popover-trigger-width)] p-0"
                        align="start"
                      >
                        <Command>
                          <CommandInput placeholder="Buscar sticker..." />
                          <CommandList>
                            <CommandEmpty className="py-2 text-center text-sm text-muted-foreground">
                              Nenhum sticker encontrado.
                            </CommandEmpty>
                            <CommandGroup>
                              {stickers?.map((sticker) => (
                                <CommandItem
                                  key={sticker.id}
                                  value={sticker.name}
                                  onSelect={() => {
                                    field.onChange(sticker.id);
                                    setStickerOpen(false);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      field.value === sticker.id
                                        ? "opacity-100"
                                        : "opacity-0",
                                    )}
                                  />
                                  {sticker.name}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Registrando...
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Registrar Visita
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
