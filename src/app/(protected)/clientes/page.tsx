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
import { clientesTable } from "@/db/schema";
import { auth } from "@/lib/auth";

import AddClienteButton from "./_components/add-cliente-button";
import ClientesList from "./_components/clientes-list";

export const dynamic = "force-dynamic";

const ClientesPage = async () => {
  let session = null;
  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch (error) {
    console.error("[auth] Erro ao recuperar sessão em clientes:", error);
  }
  if (!session?.user) {
    redirect("/authentication");
  }
  if (!session.user.clinic) {
    redirect("/clinic-form");
  }

  const clientes = await db.query.clientesTable.findMany({
    where: eq(clientesTable.clinicId, session.user.clinic.id),
    orderBy: (clientes, { asc }) => [asc(clientes.name)],
  });

  return (
    <PageContainer>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>Clientes</PageTitle>
          <PageDescription>
            Gerencie sua carteira de clientes cadastrados
          </PageDescription>
        </PageHeaderContent>
        <PageActions>
          <AddClienteButton />
        </PageActions>
      </PageHeader>
      <PageContent>
        <ClientesList clientes={clientes} />
      </PageContent>
    </PageContainer>
  );
};

export default ClientesPage;
