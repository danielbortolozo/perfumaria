"use server";

import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";

import { db } from "@/db";
import { itensVendaTable, produtosTable, vendasTable } from "@/db/schema";
import { auth } from "@/lib/auth";
import { actionClient } from "@/lib/next-safe-action";

export const deleteVenda = actionClient
  .schema(
    z.object({
      id: z.string().uuid(),
    }),
  )
  .action(async ({ parsedInput }) => {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    if (!session?.user) {
      throw new Error("Unauthorized");
    }

    const venda = await db.query.vendasTable.findFirst({
      where: eq(vendasTable.id, parsedInput.id),
      with: {
        itens: true,
      },
    });

    if (!venda || venda.clinicId !== session.user.clinic?.id) {
      throw new Error("Venda não encontrada");
    }

    await db.transaction(async (tx) => {
      // Estorna o estoque dos itens
      for (const item of venda.itens) {
        await tx
          .update(produtosTable)
          .set({
            estoque: sql`${produtosTable.estoque} + ${item.quantidade}`,
          })
          .where(eq(produtosTable.id, item.produtoId));
      }

      // Deleta a venda (itens_venda serão deletados em cascata via FK)
      await tx.delete(vendasTable).where(eq(vendasTable.id, parsedInput.id));
    });

    revalidatePath("/vendas");
    revalidatePath("/produtos");
    revalidatePath("/dashboard");
  });
