"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { db } from "@/db";
import { produtoImagemTable, produtosTable } from "@/db/schema";
import { auth } from "@/lib/auth";
import { actionClient } from "@/lib/next-safe-action";

import { upsertProdutoSchema } from "./schema";

export const upsertProduto = actionClient
  .schema(upsertProdutoSchema)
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
    const { id, imagens, ...produto } = parsedInput;

    let produtoId = id;

    if (produtoId) {
      const existingProduto = await db.query.produtosTable.findFirst({
        where: and(
          eq(produtosTable.id, produtoId),
          eq(produtosTable.clinicId, clinicId),
        ),
      });
      if (!existingProduto) {
        throw new Error("Produto não encontrado");
      }

      await db
        .update(produtosTable)
        .set(produto)
        .where(eq(produtosTable.id, produtoId));
    } else {
      const [insertedProduto] = await db
        .insert(produtosTable)
        .values({
          ...produto,
          clinicId,
        })
        .returning({ id: produtosTable.id });
      produtoId = insertedProduto.id;
    }

    if (produtoId) {
      await db
        .delete(produtoImagemTable)
        .where(eq(produtoImagemTable.produtoId, produtoId));

      if (imagens && imagens.length > 0) {
        await db.insert(produtoImagemTable).values(
          imagens.map((img) => ({
            produtoId: produtoId!,
            imagem: img,
          }))
        );
      }
    }

    revalidatePath("/produtos");
    revalidatePath("/vendas");
    revalidatePath("/dashboard");
  });
