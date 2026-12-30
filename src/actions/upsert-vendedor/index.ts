"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { db } from "@/db";
import { vendedoresTable } from "@/db/schema";
import { auth } from "@/lib/auth";
import { actionClient } from "@/lib/next-safe-action";

import { upsertVendedorSchema } from "./schema";

export const upsertVendedor = actionClient
  .schema(upsertVendedorSchema)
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
    const { id, ...vendedor } = parsedInput;

    if (id) {
      const existing = await db.query.vendedoresTable.findFirst({
        where: and(
          eq(vendedoresTable.id, id),
          eq(vendedoresTable.clinicId, clinicId),
        ),
      });
      if (!existing) {
        throw new Error("Vendedor não encontrado");
      }
    }

    await db
      .insert(vendedoresTable)
      .values({
        name: vendedor.name,
        email: vendedor.email || null,
        phoneNumber: vendedor.phoneNumber || null,
        avatarImageUrl: vendedor.avatarImageUrl || null,
        comissaoPercentual: vendedor.comissaoPercentual ?? 0,
        id,
        clinicId,
      })
      .onConflictDoUpdate({
        target: [vendedoresTable.id],
        set: {
          name: vendedor.name,
          email: vendedor.email || null,
          phoneNumber: vendedor.phoneNumber || null,
          avatarImageUrl: vendedor.avatarImageUrl || null,
          comissaoPercentual: vendedor.comissaoPercentual ?? 0,
        },
      });

    revalidatePath("/vendedores");
  });
