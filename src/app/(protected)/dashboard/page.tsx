import { eq } from "drizzle-orm";
import {
  DollarSign,
  Package,
  ShoppingCart,
  UserCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  PageContainer,
  PageContent,
  PageDescription,
  PageHeader,
  PageHeaderContent,
  PageTitle,
} from "@/components/ui/page-container";
import { db } from "@/db";
import {
  clientesTable,
  produtosTable,
  usersToClinicsTable,
  vendasTable,
  vendedoresTable,
} from "@/db/schema";
import { formatCurrencyInCents } from "@/helpers/currency";
import { auth } from "@/lib/auth";

import { MonthlyRevenueChart } from "./_components/monthly-revenue-chart";

export const dynamic = "force-dynamic";

const DashboardPage = async () => {
  let session = null;
  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch (error) {
    console.error("[auth] Erro ao verificar sessão no dashboard:", error);
  }

  if (!session?.user) {
    redirect("/authentication");
  }

  const clinics = await db.query.usersToClinicsTable.findMany({
    where: eq(usersToClinicsTable.userId, session.user.id),
  });

  if (clinics.length === 0 || !session.user.clinic?.id) {
    redirect("/clinic-form");
  }

  const clinicId = session.user.clinic.id;

  const [vendas, produtos, clientes, vendedores] = await Promise.all([
    db.query.vendasTable.findMany({
      where: eq(vendasTable.clinicId, clinicId),
    }),
    db.query.produtosTable.findMany({
      where: eq(produtosTable.clinicId, clinicId),
    }),
    db.query.clientesTable.findMany({
      where: eq(clientesTable.clinicId, clinicId),
    }),
    db.query.vendedoresTable.findMany({
      where: eq(vendedoresTable.clinicId, clinicId),
    }),
  ]);

  const faturamentoTotal = vendas
    .filter((v) => v.status === "paga")
    .reduce((acc, v) => acc + v.valorTotal, 0);

  return (
    <PageContainer>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>Visão Geral</PageTitle>
          <PageDescription>
            Acompanhe os principais indicadores de vendas e estoque
          </PageDescription>
        </PageHeaderContent>
      </PageHeader>

      <PageContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Faturamento Total</CardTitle>
              <DollarSign className="h-4 w-4 text-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrencyInCents(faturamentoTotal)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Receita de vendas pagas
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Total de Vendas</CardTitle>
              <ShoppingCart className="h-4 w-4 text-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{vendas.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Pedidos registrados
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Produtos no Catálogo</CardTitle>
              <Package className="h-4 w-4 text-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{produtos.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Itens com estoque ativo
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Clientes Cadastrados</CardTitle>
              <Users className="h-4 w-4 text-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{clientes.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {vendedores.length} vendedores na equipe
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          <Card className="flex flex-col justify-between">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-primary" />
                Realizar Venda
              </CardTitle>
              <CardDescription>
                Lance uma nova venda com múltiplos produtos e saída de estoque.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/vendas">Ir para Vendas</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="flex flex-col justify-between">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                Catálogo de Produtos
              </CardTitle>
              <CardDescription>
                Cadastre novos itens, altere preços e controle a quantidade em estoque.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link href="/produtos">Gerenciar Produtos</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="flex flex-col justify-between">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-primary" />
                Equipe de Vendas
              </CardTitle>
              <CardDescription>
                Cadastre os vendedores e configure as porcentagens de comissão.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link href="/vendedores">Ver Vendedores</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Gráfico de Faturamento e Vendas do Mês (Recebidas e Pendentes) */}
        <div className="pt-4">
          <MonthlyRevenueChart vendas={vendas} />
        </div>
      </PageContent>
    </PageContainer>
  );
};

export default DashboardPage;
