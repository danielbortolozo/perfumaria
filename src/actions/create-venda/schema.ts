import { z } from "zod";

export const itemVendaSchema = z.object({
  produtoId: z.string().uuid({ message: "Selecione um produto válido." }),
  quantidade: z.number().int().min(1, { message: "Quantidade mínima é 1." }),
  valorUnitario: z.number().int().min(1, { message: "Valor unitário é obrigatório." }),
});

export const createVendaSchema = z.object({
  clienteId: z.string().uuid({ message: "Selecione o cliente." }),
  vendedorId: z.string().uuid({ message: "Selecione o vendedor." }),
  status: z.enum(["pendente", "paga"]),
  metodoPagamento: z.string().optional(),
  observacoes: z.string().optional(),
  itens: z
    .array(itemVendaSchema)
    .min(1, { message: "Adicione ao menos um produto à venda." }),
});

export type CreateVendaSchema = z.infer<typeof createVendaSchema>;
