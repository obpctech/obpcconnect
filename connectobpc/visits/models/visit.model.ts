import { z } from "zod";

export const VisitSchema = z.object({
  id: z.string().uuid(),
  visitorId: z.string().uuid(),
  registeredBy: z.string().uuid(),
  stickerId: z.string().uuid(),
  createdAt: z.coerce.date(),
});

export type Visit = z.infer<typeof VisitSchema>;

export const CreateVisitSchema = z.object({
  visitorId: z.string().uuid(),
  registeredBy: z.string().uuid(),
  stickerId: z.string().uuid(),
});

export type CreateVisitInput = z.infer<typeof CreateVisitSchema>;

export const RegisterVisitInputSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  phone: z.string().regex(/^\d{11}$/, "Telefone inválido"),
  stickerId: z.string().uuid().optional(),
});

export type RegisterVisitInput = z.infer<typeof RegisterVisitInputSchema>;

export interface RegisterVisitResult {
  visit: Visit;
  visitCount: number;
  visitorName: string;
  isNewVisitor: boolean;
  visits: Visit[];
}

export interface VisitWithRelations extends Visit {
  visitor: {
    id: string;
    name: string;
    phone: string;
  };
  sticker: {
    id: string;
    name: string;
  };
  visitNumber: number;
}
