import { z } from "zod";
import { Visit } from "@/connectobpc/visits/models/visit.model";

export const VisitorSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  phone: z.string().regex(/^\d{11}$/, "Telefone deve ter 11 dígitos"),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type Visitor = z.infer<typeof VisitorSchema>;

export const CreateVisitorSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  phone: z.string().regex(/^\d{11}$/, "Telefone inválido"),
});

export type CreateVisitorInput = z.infer<typeof CreateVisitorSchema>;

export interface VisitorWithStats extends Visitor {
  visitCount: number;
  lastVisitAt: Date;
  visits: Visit[];
}
