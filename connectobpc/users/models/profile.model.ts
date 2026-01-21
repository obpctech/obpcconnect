import { z } from "zod";

export const UpdateProfileSchema = z
  .object({
    name: z.string().min(1, "Nome é obrigatório").optional(),
    avatarUrl: z.string().url("URL inválida").nullable().optional(),
    currentPassword: z
      .string()
      .min(6, "Senha deve ter pelo menos 6 caracteres")
      .optional(),
    newPassword: z
      .string()
      .min(6, "Nova senha deve ter pelo menos 6 caracteres")
      .optional(),
  })
  .refine(
    (data) => {
      if (data.newPassword && !data.currentPassword) {
        return false;
      }
      return true;
    },
    {
      message: "Senha atual é obrigatória para alterar a senha",
      path: ["currentPassword"],
    },
  );

export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
