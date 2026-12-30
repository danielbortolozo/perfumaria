"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { db } from "@/db";
import { clientesTable } from "@/db/schema";
import { auth } from "@/lib/auth";
import { actionClient } from "@/lib/next-safe-action";

import { upsertClienteSchema } from "./schema";

export const upsertCliente = actionClient
  .schema(upsertClienteSchema)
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
    const { id, ...cliente } = parsedInput;

    if (id) {
      const existing = await db.query.clientesTable.findFirst({
        where: and(
          eq(clientesTable.id, id),
          eq(clientesTable.clinicId, clinicId),
        ),
      });
      if (!existing) {
        throw new Error("Cliente não encontrado");
      }
    }

    await db
      .insert(clientesTable)
      .values({
        ...cliente,
        id,
        clinicId,
      })
      .onConflictDoUpdate({
        target: [clientesTable.id],
        set: cliente,
      });

    revalidatePath("/clientes");
    revalidatePath("/patients");
  });
