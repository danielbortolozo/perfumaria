"use server";

import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { db } from "@/db";
import { produtosTable, vendasTable } from "@/db/schema";
import { auth } from "@/lib/auth";
import { actionClient } from "@/lib/next-safe-action";

import { updateVendaStatusSchema } from "./schema";

export const updateVendaStatus = actionClient
  .schema(updateVendaStatusSchema)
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

    // Se estiver cancelando uma venda que estava ativa (paga ou pendente), devolve o estoque
    if (parsedInput.status === "cancelada" && venda.status !== "cancelada") {
      await db.transaction(async (tx) => {
        for (const item of venda.itens) {
          await tx
            .update(produtosTable)
            .set({
              estoque: sql`${produtosTable.estoque} + ${item.quantidade}`,
            })
            .where(eq(produtosTable.id, item.produtoId));
        }

        await tx
          .update(vendasTable)
          .set({ status: "cancelada" })
          .where(eq(vendasTable.id, parsedInput.id));
      });
    } else if (venda.status === "cancelada" && parsedInput.status !== "cancelada") {
      // Se estiver reativando uma venda cancelada, baixa o estoque novamente
      await db.transaction(async (tx) => {
        for (const item of venda.itens) {
          await tx
            .update(produtosTable)
            .set({
              estoque: sql`${produtosTable.estoque} - ${item.quantidade}`,
            })
            .where(eq(produtosTable.id, item.produtoId));
        }

        await tx
          .update(vendasTable)
          .set({ status: parsedInput.status })
          .where(eq(vendasTable.id, parsedInput.id));
      });
    } else {
      await db
        .update(vendasTable)
        .set({ status: parsedInput.status })
        .where(eq(vendasTable.id, parsedInput.id));
    }

    revalidatePath("/vendas");
    revalidatePath("/produtos");
    revalidatePath("/dashboard");
  });
