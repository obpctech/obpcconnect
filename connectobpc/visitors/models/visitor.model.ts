import { z } from "zod";
import { Visit } from "@/connectobpc/visits/models/visit.model";

export const VisitorSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  phone: z.string().regex(/^\d{10,11}$/, "Telefone deve ter 10 ou 11 dígitos"),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type Visitor = z.infer<typeof VisitorSchema>;

export const CreateVisitorSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  phone: z
    .string()
    .transform((val) => val.replace(/\D/g, ""))
    .pipe(
      z
        .string()
        .min(10, "Telefone deve ter no mínimo 10 dígitos")
        .max(11, "Telefone deve ter no máximo 11 dígitos"),
    ),
});

export type CreateVisitorInput = z.infer<typeof CreateVisitorSchema>;

export const UpdateVisitorSchema = CreateVisitorSchema.partial();

export type UpdateVisitorInput = z.infer<typeof UpdateVisitorSchema>;

export interface VisitorWithStats extends Visitor {
  visitCount: number;
  lastVisitAt: Date;
  visits: Visit[];
}
