import { desc, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  PageContainer,
  PageContent,
  PageDescription,
  PageHeader,
  PageHeaderContent,
  PageTitle,
} from "@/components/ui/page-container";
import { db } from "@/db";
import { clientesTable, vendasTable } from "@/db/schema";
import { auth } from "@/lib/auth";

import { RelatorioCliente } from "./_components/relatorio-cliente";

export const dynamic = "force-dynamic";

const RelatoriosPage = async () => {
  let session = null;
  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch (error) {
    console.error("[auth] Erro ao recuperar sessão em relatórios:", error);
  }

  if (!session?.user) {
    redirect("/authentication");
  }

  if (!session.user.clinic) {
    redirect("/clinic-form");
  }

  const clinicId = session.user.clinic.id;

  const [clientes, vendas] = await Promise.all([
    db.query.clientesTable.findMany({
      where: eq(clientesTable.clinicId, clinicId),
      orderBy: (clientes, { asc }) => [asc(clientes.name)],
    }),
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
  ]);

  return (
    <PageContainer>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>Relatórios</PageTitle>
          <PageDescription>
            Consulte o histórico completo de compras, itens e pagamentos de cada cliente
          </PageDescription>
        </PageHeaderContent>
      </PageHeader>
      <PageContent>
        <RelatorioCliente clientes={clientes} vendas={vendas} />
      </PageContent>
    </PageContainer>
  );
};

export default RelatoriosPage;
