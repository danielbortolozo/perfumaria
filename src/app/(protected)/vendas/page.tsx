import { desc, eq } from "drizzle-orm";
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
import { clientesTable, produtosTable, vendasTable, vendedoresTable } from "@/db/schema";
import { auth } from "@/lib/auth";

import AddVendaButton from "./_components/add-venda-button";
import VendasList from "./_components/vendas-list";

export const dynamic = "force-dynamic";

const VendasPage = async () => {
  let session = null;
  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch (error) {
    console.error("[auth] Erro ao recuperar sessão em vendas:", error);
  }
  if (!session?.user) {
    redirect("/authentication");
  }
  if (!session.user.clinic) {
    redirect("/clinic-form");
  }

  const clinicId = session.user.clinic.id;

  const [vendas, clientes, vendedores, produtos] = await Promise.all([
    db.query.vendasTable.findMany({
      where: eq(vendasTable.clinicId, clinicId),
      orderBy: [desc(vendasTable.data)],
      with: {
        cliente: true,
        vendedor: true,
        itens: {
          with: {
            produto: true,
          },
        },
      },
    }),
    db.query.clientesTable.findMany({
      where: eq(clientesTable.clinicId, clinicId),
      orderBy: (clientes, { asc }) => [asc(clientes.name)],
    }),
    db.query.vendedoresTable.findMany({
      where: eq(vendedoresTable.clinicId, clinicId),
      orderBy: (vendedores, { asc }) => [asc(vendedores.name)],
    }),
    db.query.produtosTable.findMany({
      where: eq(produtosTable.clinicId, clinicId),
      orderBy: (produtos, { asc }) => [asc(produtos.descricao)],
    }),
  ]);

  return (
    <PageContainer>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>Vendas</PageTitle>
          <PageDescription>
            Registro e histórico de pedidos e saídas de estoque
          </PageDescription>
        </PageHeaderContent>
        <PageActions>
          <AddVendaButton
            clientes={clientes}
            vendedores={vendedores}
            produtos={produtos}
          />
        </PageActions>
      </PageHeader>
      <PageContent>
        <VendasList vendas={vendas} />
      </PageContent>
    </PageContainer>
  );
};

export default VendasPage;
