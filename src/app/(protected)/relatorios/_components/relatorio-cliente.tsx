"use client";

import dayjs from "dayjs";
import {
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  FileDown,
  Mail,
  Package,
  Phone,
  Printer,
  Search,
  ShoppingCart,
  User,
  Users,
  X,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrencyInCents } from "@/helpers/currency";

export interface ClienteItem {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  sex: "male" | "female";
  createdAt: Date;
}

export interface VendaRelatorio {
  id: string;
  data: Date;
  status: "pendente" | "paga" | "cancelada" | string;
  valorTotal: number;
  metodoPagamento: string | null;
  observacoes: string | null;
  clienteId: string;
  cliente: {
    id: string;
    name: string;
    phoneNumber?: string;
    email?: string;
  };
  vendedor: {
    id: string;
    name: string;
  };
  itens: {
    id: string;
    quantidade: number;
    valorUnitario: number;
    valorTotal: number;
    produto: {
      id: string;
      descricao: string;
    };
  }[];
}

interface RelatorioClienteProps {
  clientes: ClienteItem[];
  vendas: VendaRelatorio[];
}

export function RelatorioCliente({ clientes, vendas }: RelatorioClienteProps) {
  const [selectedClienteId, setSelectedClienteId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<
    "todas" | "paga" | "pendente" | "cancelada"
  >("todas");

  // Filtrar lista de clientes pelo input de pesquisa
  const filteredClientes = useMemo(() => {
    if (!searchQuery.trim()) return clientes;
    const q = searchQuery.toLowerCase().trim();
    return clientes.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phoneNumber.includes(q) ||
        c.email.toLowerCase().includes(q),
    );
  }, [clientes, searchQuery]);

  // Cliente atualmente selecionado
  const selectedCliente = useMemo(() => {
    return clientes.find((c) => c.id === selectedClienteId) || null;
  }, [clientes, selectedClienteId]);

  // Todas as compras do cliente selecionado
  const clienteVendas = useMemo(() => {
    if (!selectedClienteId) return [];
    return vendas.filter((v) => v.clienteId === selectedClienteId);
  }, [vendas, selectedClienteId]);

  // Vendas filtradas por status
  const filteredVendas = useMemo(() => {
    if (statusFilter === "todas") return clienteVendas;
    return clienteVendas.filter((v) => v.status === statusFilter);
  }, [clienteVendas, statusFilter]);

  // Métricas do cliente selecionado
  const metrics = useMemo(() => {
    const pagas = clienteVendas.filter((v) => v.status === "paga");
    const pendentes = clienteVendas.filter((v) => v.status === "pendente");
    const canceladas = clienteVendas.filter((v) => v.status === "cancelada");

    const totalPago = pagas.reduce((acc, v) => acc + v.valorTotal, 0);
    const totalPendente = pendentes.reduce((acc, v) => acc + v.valorTotal, 0);
    const totalGeral = totalPago + totalPendente;

    const ticketMedio =
      pagas.length > 0 ? Math.round(totalPago / pagas.length) : 0;

    return {
      totalVendas: clienteVendas.length,
      pagasCount: pagas.length,
      pendentesCount: pendentes.length,
      canceladasCount: canceladas.length,
      totalPago,
      totalPendente,
      totalGeral,
      ticketMedio,
    };
  }, [clienteVendas]);

  const handleSelectCliente = (id: string) => {
    setSelectedClienteId(id);
    setStatusFilter("todas");
  };

  const handleClearSelection = () => {
    setSelectedClienteId("");
    setSearchQuery("");
    setStatusFilter("todas");
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="space-y-6">
      {/* Barra de Pesquisa e Seleção de Cliente */}
      <Card className="print:hidden">
        <CardHeader className="pb-3">
          <CardTitle className="text-base sm:text-lg flex items-center gap-2">
            <Search className="h-5 w-5 text-primary" />
            Pesquisar Cliente
          </CardTitle>
          <CardDescription>
            Busque pelo nome, telefone ou selecione na lista para visualizar todas as compras
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Input de Busca */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                placeholder="Digitar nome, telefone ou email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-10"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Seletor Dropdown */}
            <div className="w-full sm:w-[280px]">
              <Select
                value={selectedClienteId}
                onValueChange={handleSelectCliente}
              >
                <SelectTrigger className="h-10 w-full">
                  <SelectValue placeholder="Selecione na lista..." />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  {clientes.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Botão Limpar Seleção */}
            {selectedCliente && (
              <Button
                variant="outline"
                onClick={handleClearSelection}
                className="h-10"
              >
                <X className="h-4 w-4 mr-1" />
                Limpar
              </Button>
            )}
          </div>

          {/* Sugestões ao digitar na pesquisa (quando nenhum cliente está selecionado ou quer trocar) */}
          {searchQuery.trim().length > 0 && !selectedCliente && (
            <div className="mt-3 border rounded-lg divide-y bg-background max-h-[220px] overflow-y-auto">
              {filteredClientes.length === 0 ? (
                <div className="p-4 text-center text-xs text-muted-foreground">
                  Nenhum cliente encontrado para &quot;{searchQuery}&quot;.
                </div>
              ) : (
                filteredClientes.map((c) => {
                  const comprasCount = vendas.filter(
                    (v) => v.clienteId === c.id,
                  ).length;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        handleSelectCliente(c.id);
                        setSearchQuery("");
                      }}
                      className="w-full text-left p-3 hover:bg-muted/50 transition-colors flex items-center justify-between text-xs sm:text-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-semibold text-foreground">{c.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {c.phoneNumber} {c.email && `• ${c.email}`}
                          </p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-[11px]">
                        {comprasCount} {comprasCount === 1 ? "compra" : "compras"}
                      </Badge>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Exibição do Relatório do Cliente Selecionado */}
      {selectedCliente ? (
        <div className="space-y-6">
          {/* Card com Detalhes do Cliente e Métricas */}
          <Card className="border-primary/20 shadow-xs">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12 border">
                  <AvatarFallback className="bg-primary/10 text-primary font-bold text-base">
                    {selectedCliente.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-xl font-bold flex items-center gap-2">
                    {selectedCliente.name}
                  </CardTitle>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground mt-1">
                    <span className="flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5 text-primary" />
                      {selectedCliente.phoneNumber}
                    </span>
                    {selectedCliente.email && (
                      <span className="flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5 text-primary" />
                        {selectedCliente.email}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Ações (Imprimir Relatório) */}
              <div className="flex items-center gap-2 print:hidden self-start sm:self-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePrint}
                  className="h-9 text-xs"
                >
                  <Printer className="h-4 w-4 mr-1.5" />
                  Imprimir Relatório
                </Button>
                <Button asChild size="sm" className="h-9 text-xs">
                  <Link href="/vendas">
                    <ShoppingCart className="h-4 w-4 mr-1.5" />
                    Nova Venda
                  </Link>
                </Button>
              </div>
            </CardHeader>

            <CardContent className="pt-4">
              {/* Grid com os Cards de Indicadores do Cliente */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* 1. Total de Pedidos */}
                <div className="p-3.5 rounded-lg border bg-muted/20 flex flex-col justify-between">
                  <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <ShoppingCart className="h-3.5 w-3.5 text-foreground" />
                    Total de Compras
                  </span>
                  <div className="mt-1 text-2xl font-bold text-foreground">
                    {metrics.totalVendas}
                  </div>
                  <span className="text-[11px] text-muted-foreground mt-0.5">
                    {metrics.pagasCount} pagas • {metrics.pendentesCount} pendentes
                  </span>
                </div>

                {/* 2. Total Pago (Verde) */}
                <div className="p-3.5 rounded-lg border border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20 flex flex-col justify-between">
                  <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    Total Recebido / Pago
                  </span>
                  <div className="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    {formatCurrencyInCents(metrics.totalPago)}
                  </div>
                  <span className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80 mt-0.5 font-medium">
                    {metrics.pagasCount} {metrics.pagasCount === 1 ? "pedido quitado" : "pedidos quitados"}
                  </span>
                </div>

                {/* 3. Total Pendente (Laranja) */}
                <div className="p-3.5 rounded-lg border border-amber-500/30 bg-amber-50/50 dark:bg-amber-950/20 flex flex-col justify-between">
                  <span className="text-xs font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    Total a Receber
                  </span>
                  <div className="mt-1 text-2xl font-extrabold text-amber-600 dark:text-amber-400">
                    {formatCurrencyInCents(metrics.totalPendente)}
                  </div>
                  <span className="text-[11px] text-amber-700/80 dark:text-amber-400/80 mt-0.5 font-medium">
                    {metrics.pendentesCount}{" "}
                    {metrics.pendentesCount === 1
                      ? "pedido pendente"
                      : "pedidos pendentes"}
                  </span>
                </div>

                {/* 4. Valor Total das Vendas */}
                <div className="p-3.5 rounded-lg border bg-muted/20 flex flex-col justify-between">
                  <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <DollarSign className="h-3.5 w-3.5 text-foreground" />
                    Valor Total das Vendas
                  </span>
                  <div className="mt-1 text-2xl font-bold text-foreground">
                    {formatCurrencyInCents(metrics.totalGeral)}
                  </div>
                  <span className="text-[11px] text-muted-foreground mt-0.5">
                    Soma de todas as compras do cliente
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Filtros e Lista de Compras do Cliente */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Package className="h-4 w-4 text-primary" />
                Histórico de Compras de {selectedCliente.name} ({clienteVendas.length})
              </h3>

              {/* Filtros de Status */}
              <div className="flex flex-wrap items-center gap-1.5 print:hidden">
                <Button
                  variant={statusFilter === "todas" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter("todas")}
                  className="text-xs h-8"
                >
                  Todas ({clienteVendas.length})
                </Button>
                <Button
                  variant={statusFilter === "paga" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter("paga")}
                  className={`text-xs h-8 ${
                    statusFilter !== "paga" && metrics.pagasCount > 0
                      ? "text-emerald-600 border-emerald-500/40"
                      : ""
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Pagas ({metrics.pagasCount})
                </Button>
                <Button
                  variant={statusFilter === "pendente" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter("pendente")}
                  className={`text-xs h-8 ${
                    statusFilter !== "pendente" && metrics.pendentesCount > 0
                      ? "text-amber-600 border-amber-500/40"
                      : ""
                  }`}
                >
                  <Clock className="w-3 h-3 mr-1" />
                  Pendentes ({metrics.pendentesCount})
                </Button>
                {metrics.canceladasCount > 0 && (
                  <Button
                    variant={statusFilter === "cancelada" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setStatusFilter("cancelada")}
                    className="text-xs h-8 text-rose-600"
                  >
                    <XCircle className="w-3 h-3 mr-1" />
                    Canceladas ({metrics.canceladasCount})
                  </Button>
                )}
              </div>
            </div>

            {/* Lista das Compras */}
            {filteredVendas.length === 0 ? (
              <div className="p-10 text-center border rounded-xl border-dashed bg-muted/10 space-y-2">
                <ShoppingCart className="h-8 w-8 text-muted-foreground mx-auto" />
                <p className="font-semibold text-sm text-foreground">
                  {clienteVendas.length === 0
                    ? "Este cliente ainda não possui compras registradas."
                    : "Nenhuma compra encontrada para o filtro selecionado."}
                </p>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  {clienteVendas.length === 0
                    ? "Você pode lançar um novo pedido para este cliente a qualquer momento através do menu Vendas."
                    : "Tente selecionar outro filtro de status acima."}
                </p>
                {clienteVendas.length === 0 && (
                  <div className="pt-2">
                    <Button asChild size="sm">
                      <Link href="/vendas">Realizar Primeira Venda</Link>
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredVendas.map((venda, index) => {
                  const dataFormatada = dayjs(venda.data).format(
                    "DD/MM/YYYY [às] HH:mm",
                  );

                  return (
                    <Card
                      key={venda.id}
                      className="overflow-hidden border transition-all hover:shadow-xs"
                    >
                      <CardContent className="p-4 sm:p-5 space-y-3">
                        {/* Linha superior: Valor, Data, Status, Pagamento */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-muted-foreground bg-muted px-2 py-0.5 rounded">
                              Pedido #{filteredVendas.length - index}
                            </span>
                            <span className="font-extrabold text-lg text-primary">
                              {formatCurrencyInCents(venda.valorTotal)}
                            </span>

                            {venda.status === "paga" && (
                              <Badge
                                variant="outline"
                                className="border-emerald-500 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 font-semibold"
                              >
                                <CheckCircle2 className="w-3 h-3 mr-1" /> PAGO
                              </Badge>
                            )}
                            {venda.status === "pendente" && (
                              <Badge
                                variant="outline"
                                className="border-amber-500 text-amber-600 bg-amber-50 dark:bg-amber-950/30 font-semibold animate-pulse"
                              >
                                <Clock className="w-3 h-3 mr-1" /> PENDENTE
                              </Badge>
                            )}
                            {venda.status === "cancelada" && (
                              <Badge
                                variant="outline"
                                className="border-rose-500 text-rose-600 bg-rose-50 dark:bg-rose-950/30"
                              >
                                <XCircle className="w-3 h-3 mr-1" /> CANCELADA
                              </Badge>
                            )}

                            {venda.metodoPagamento && (
                              <Badge variant="secondary" className="text-xs">
                                {venda.metodoPagamento}
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              {dataFormatada}
                            </span>
                            {venda.vendedor?.name && (
                              <span className="flex items-center gap-1 font-medium text-foreground">
                                • Vendedor: {venda.vendedor.name}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Itens comprados neste pedido */}
                        <div className="space-y-2 pt-1">
                          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                            <Package className="h-3.5 w-3.5" />
                            Itens do Pedido ({venda.itens.length}):
                          </div>

                          <div className="rounded-lg border bg-muted/20 overflow-hidden divide-y text-xs">
                            {venda.itens.map((item) => (
                              <div
                                key={item.id}
                                className="p-2.5 flex items-center justify-between gap-3 bg-background/50 hover:bg-background transition-colors"
                              >
                                <div className="flex items-center gap-2">
                                  <Badge
                                    variant="outline"
                                    className="font-bold bg-muted/50"
                                  >
                                    {item.quantidade}x
                                  </Badge>
                                  <span className="font-medium text-foreground">
                                    {item.produto.descricao}
                                  </span>
                                </div>

                                <div className="flex items-center gap-4 text-right">
                                  <span className="text-muted-foreground hidden sm:inline">
                                    Unitário:{" "}
                                    {formatCurrencyInCents(item.valorUnitario)}
                                  </span>
                                  <span className="font-bold text-foreground">
                                    {formatCurrencyInCents(item.valorTotal)}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Observações da venda se houver */}
                        {venda.observacoes && (
                          <div className="text-xs text-muted-foreground bg-muted/30 border rounded-md p-2">
                            <strong>Observações:</strong> {venda.observacoes}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Estado inicial quando nenhum cliente foi selecionado ainda */
        <Card className="border-dashed bg-muted/10">
          <CardContent className="p-8 sm:p-12 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
              <Users className="h-7 w-7" />
            </div>
            <div className="max-w-md mx-auto space-y-1">
              <h3 className="font-bold text-lg text-foreground">
                Selecione um cliente para ver o relatório
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Utilize o campo de busca acima ou escolha um cliente da lista rápida abaixo para consultar todas as compras, status de pagamento e histórico de produtos.
              </p>
            </div>

            {/* Lista Rápida dos Clientes */}
            <div className="max-w-3xl mx-auto pt-4 text-left">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Clientes Cadastrados ({clientes.length}):
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-[360px] overflow-y-auto p-1">
                {clientes.map((c) => {
                  const totalCompras = vendas.filter(
                    (v) => v.clienteId === c.id,
                  ).length;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectCliente(c.id)}
                      className="p-3 rounded-lg border bg-background hover:border-primary/50 hover:bg-muted/30 transition-all text-left flex flex-col justify-between group"
                    >
                      <div className="space-y-0.5">
                        <p className="font-semibold text-xs text-foreground group-hover:text-primary transition-colors">
                          {c.name}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {c.phoneNumber}
                        </p>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[10px]">
                        <span className="text-muted-foreground">Compras:</span>
                        <Badge
                          variant="secondary"
                          className="font-medium text-[10px] h-5"
                        >
                          {totalCompras} {totalCompras === 1 ? "venda" : "vendas"}
                        </Badge>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
