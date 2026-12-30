"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";

import { db } from "@/db";
import { clientesTable } from "@/db/schema";
import { auth } from "@/lib/auth";
import { actionClient } from "@/lib/next-safe-action";

export const deleteCliente = actionClient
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
    const cliente = await db.query.clientesTable.findFirst({
      where: eq(clientesTable.id, parsedInput.id),
    });
    if (!cliente || cliente.clinicId !== session.user.clinic?.id) {
      throw new Error("Cliente não encontrado");
    }

    try {
      await db.delete(clientesTable).where(eq(clientesTable.id, parsedInput.id));
    } catch {
      throw new Error(
        "Não é possível excluir este cliente pois ele possui vendas vinculadas.",
      );
    }

    revalidatePath("/clientes");
    revalidatePath("/patients");
  });
