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
import { vendedoresTable } from "@/db/schema";
import { auth } from "@/lib/auth";

import AddVendedorButton from "./_components/add-vendedor-button";
import VendedoresList from "./_components/vendedores-list";

export const dynamic = "force-dynamic";

const VendedoresPage = async () => {
  let session = null;
  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch (error) {
    console.error("[auth] Erro ao recuperar sessão em vendedores:", error);
  }
  if (!session?.user) {
    redirect("/authentication");
  }
  if (!session.user.clinic) {
    redirect("/clinic-form");
  }

  const vendedores = await db.query.vendedoresTable.findMany({
    where: eq(vendedoresTable.clinicId, session.user.clinic.id),
    orderBy: (vendedores, { asc }) => [asc(vendedores.name)],
  });

  return (
    <PageContainer>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>Vendedores</PageTitle>
          <PageDescription>
            Gerencie sua equipe de vendedores e comissões
          </PageDescription>
        </PageHeaderContent>
        <PageActions>
          <AddVendedorButton />
        </PageActions>
      </PageHeader>
      <PageContent>
        <VendedoresList vendedores={vendedores} />
      </PageContent>
    </PageContainer>
  );
};

export default VendedoresPage;
