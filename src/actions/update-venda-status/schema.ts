import { z } from "zod";

export const updateVendaStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["pendente", "paga", "cancelada"]),
});

export type UpdateVendaStatusSchema = z.infer<typeof updateVendaStatusSchema>;
