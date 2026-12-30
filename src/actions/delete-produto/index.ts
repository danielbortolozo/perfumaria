"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";

import { db } from "@/db";
import { produtosTable } from "@/db/schema";
import { auth } from "@/lib/auth";
import { actionClient } from "@/lib/next-safe-action";

export const deleteProduto = actionClient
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
    const produto = await db.query.produtosTable.findFirst({
      where: eq(produtosTable.id, parsedInput.id),
    });
    if (!produto || produto.clinicId !== session.user.clinic?.id) {
      throw new Error("Produto não encontrado");
    }

    try {
      await db.delete(produtosTable).where(eq(produtosTable.id, parsedInput.id));
    } catch {
      throw new Error(
        "Não é possível excluir este produto pois ele já está vinculado a uma ou mais vendas.",
      );
    }

    revalidatePath("/produtos");
  });
