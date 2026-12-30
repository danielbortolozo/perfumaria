import { z } from "zod";

export const upsertProdutoSchema = z.object({
  id: z.string().uuid().optional(),
  descricao: z.string().trim().min(1, {
    message: "Descrição é obrigatória.",
  }),
  valorDoProduto: z.number().min(1, {
    message: "Valor do produto deve ser maior que zero.",
  }),
  estoque: z.number().int().min(0, {
    message: "Estoque não pode ser negativo.",
  }),
  imagens: z.array(z.string()).optional().default([]),
});

export type UpsertProdutoSchema = z.infer<typeof upsertProdutoSchema>;
