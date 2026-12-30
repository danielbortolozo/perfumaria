import { z } from "zod";

export const upsertVendedorSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, {
    message: "Nome é obrigatório.",
  }),
  email: z
    .string()
    .trim()
    .email({ message: "E-mail inválido." })
    .optional()
    .or(z.literal("")),
  phoneNumber: z.string().trim().optional().or(z.literal("")),
  comissaoPercentual: z.number().min(0).max(100),
  avatarImageUrl: z.string().url().optional().or(z.literal("")),
});

export type UpsertVendedorSchema = z.infer<typeof upsertVendedorSchema>;
