import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  PageActions,
  PageContainer,
  PageContent,
  PageDescription,
  PageHeader,
  PageHeaderContent,
  PageTitle,
} from "@/components/ui/page-container";
import { db } from "@/db";
import { produtosTable } from "@/db/schema";
import { auth } from "@/lib/auth";

import AddProdutoButton from "./_components/add-produto-button";
import ProdutosList from "./_components/produtos-list";

export const dynamic = "force-dynamic";

const ProdutosPage = async () => {
  let session = null;
  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch (error) {
    console.error("[auth] Erro ao recuperar sessão em produtos:", error);
  }
  if (!session?.user) {
    redirect("/authentication");
  }
  if (!session.user.clinic) {
    redirect("/clinic-form");
  }

  const produtos = await db.query.produtosTable.findMany({
    where: eq(produtosTable.clinicId, session.user.clinic.id),
    with: {
      imagens: true,
    },
    orderBy: (produtos, { asc }) => [asc(produtos.descricao)],
  });

  return (
    <PageContainer>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>Produtos</PageTitle>
          <PageDescription>
            Gerencie o catálogo de produtos e controle de estoque
          </PageDescription>
        </PageHeaderContent>
        <PageActions>
          <AddProdutoButton />
        </PageActions>
      </PageHeader>
      <PageContent>
        <ProdutosList produtos={produtos} />
      </PageContent>
    </PageContainer>
  );
};

export default ProdutosPage;
