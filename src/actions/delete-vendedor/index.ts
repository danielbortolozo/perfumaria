"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";

import { db } from "@/db";
import { vendedoresTable } from "@/db/schema";
import { auth } from "@/lib/auth";
import { actionClient } from "@/lib/next-safe-action";

export const deleteVendedor = actionClient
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
    const vendedor = await db.query.vendedoresTable.findFirst({
      where: eq(vendedoresTable.id, parsedInput.id),
    });
    if (!vendedor || vendedor.clinicId !== session.user.clinic?.id) {
      throw new Error("Vendedor não encontrado");
    }

    try {
      await db
        .delete(vendedoresTable)
        .where(eq(vendedoresTable.id, parsedInput.id));
    } catch {
      throw new Error(
        "Não é possível excluir este vendedor pois ele possui vendas vinculadas.",
      );
    }

    revalidatePath("/vendedores");
  });
