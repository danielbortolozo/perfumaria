"use server";

import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { db } from "@/db";
import { itensVendaTable, produtosTable, vendasTable } from "@/db/schema";
import { auth } from "@/lib/auth";
import { actionClient } from "@/lib/next-safe-action";

import { createVendaSchema } from "./schema";

export const createVenda = actionClient
  .schema(createVendaSchema)
  .action(async ({ parsedInput }) => {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    if (!session?.user) {
      throw new Error("Unauthorized");
    }
    if (!session?.user.clinic?.id) {
      throw new Error("Clínica / Empresa não encontrada");
    }

    const clinicId = session.user.clinic.id;
    const { clienteId, vendedorId, status, metodoPagamento, observacoes, itens } =
      parsedInput;

    const valorTotal = itens.reduce(
      (acc, item) => acc + item.quantidade * item.valorUnitario,
      0,
    );

    await db.transaction(async (tx) => {
      // 1. Cria a venda
      const [venda] = await tx
        .insert(vendasTable)
        .values({
          clinicId,
          clienteId,
          vendedorId,
          valorTotal,
          metodoPagamento: metodoPagamento || null,
          observacoes: observacoes || null,
          status: status || "paga",
        })
        .returning();

      // 2. Insere os itens da venda
      await tx.insert(itensVendaTable).values(
        itens.map((item) => ({
          vendaId: venda.id,
          produtoId: item.produtoId,
          quantidade: item.quantidade,
          valorUnitario: item.valorUnitario,
          valorTotal: item.quantidade * item.valorUnitario,
        })),
      );

      // 3. Atualiza o estoque de cada produto
      for (const item of itens) {
        await tx
          .update(produtosTable)
          .set({
            estoque: sql`${produtosTable.estoque} - ${item.quantidade}`,
          })
          .where(eq(produtosTable.id, item.produtoId));
      }
    });

    revalidatePath("/vendas");
    revalidatePath("/produtos");
    revalidatePath("/dashboard");
  });
