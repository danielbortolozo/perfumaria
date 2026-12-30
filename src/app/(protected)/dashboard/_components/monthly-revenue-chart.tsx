"use client";

import "dayjs/locale/pt-br";

import dayjs from "dayjs";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  DollarSign,
  TrendingUp,
} from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatCurrencyInCents } from "@/helpers/currency";

dayjs.locale("pt-br");

interface VendaItem {
  id: string;
  data: Date | string;
  status: "paga" | "pendente" | "cancelada" | string;
  valorTotal: number;
}

interface MonthlyRevenueChartProps {
  vendas: VendaItem[];
}

export function MonthlyRevenueChart({ vendas }: MonthlyRevenueChartProps) {
  const [selectedDate, setSelectedDate] = useState(() => dayjs());

  const handlePrevMonth = () => {
    setSelectedDate((prev) => prev.subtract(1, "month"));
  };

  const handleNextMonth = () => {
    setSelectedDate((prev) => prev.add(1, "month"));
  };

  const handleCurrentMonth = () => {
    setSelectedDate(dayjs());
  };

  // Filtrar apenas vendas com status 'paga' no mês/ano selecionado
  const paidSalesInMonth = useMemo(() => {
    return vendas.filter((v) => {
      if (v.status !== "paga") return false;
      const d = dayjs(v.data);
      return (
        d.month() === selectedDate.month() && d.year() === selectedDate.year()
      );
    });
  }, [vendas, selectedDate]);

  const daysInMonth = selectedDate.daysInMonth();

  // Agrupamento diário
  const daysData = useMemo(() => {
    return Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const salesOnDay = paidSalesInMonth.filter(
        (v) => dayjs(v.data).date() === day,
      );
      const totalOnDay = salesOnDay.reduce((acc, v) => acc + v.valorTotal, 0);

      return {
        day,
        dateFormatted: selectedDate.date(day).format("DD/MM/YYYY"),
        total: totalOnDay,
        count: salesOnDay.length,
      };
    });
  }, [paidSalesInMonth, selectedDate, daysInMonth]);

  // Total faturado no mês
  const totalMonthRevenue = useMemo(() => {
    return paidSalesInMonth.reduce((acc, v) => acc + v.valorTotal, 0);
  }, [paidSalesInMonth]);

  // Maior faturamento em um único dia para calcular a proporção das barras
  const maxDailyRevenue = useMemo(() => {
    const max = Math.max(...daysData.map((d) => d.total), 0);
    return max > 0 ? max : 10000; // base de R$ 100 se não houver vendas
  }, [daysData]);

  // Ticket médio no mês
  const ticketMedio = useMemo(() => {
    if (paidSalesInMonth.length === 0) return 0;
    return Math.round(totalMonthRevenue / paidSalesInMonth.length);
  }, [paidSalesInMonth, totalMonthRevenue]);

  // Melhor dia de faturamento
  const bestDay = useMemo(() => {
    if (paidSalesInMonth.length === 0) return null;
    return [...daysData].sort((a, b) => b.total - a.total)[0];
  }, [paidSalesInMonth, daysData]);

  const monthNameCapitalized = useMemo(() => {
    const raw = selectedDate.format("MMMM [de] YYYY");
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }, [selectedDate]);

  const isCurrentMonth =
    selectedDate.month() === dayjs().month() &&
    selectedDate.year() === dayjs().year();

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-foreground" />
              Faturamento do Mês
            </CardTitle>
            <Badge variant="outline" className="text-xs">
              Vendas Recebidas
            </Badge>
          </div>
          <CardDescription className="text-xs sm:text-sm mt-1">
            Receita diária confirmada referente a {monthNameCapitalized}
          </CardDescription>
        </div>

        {/* Navegador de Mês */}
        <div className="flex items-center gap-2 self-start sm:self-center">
          {!isCurrentMonth && (
            <Button
              variant="outline"
              size="xs"
              onClick={handleCurrentMonth}
              className="text-xs h-8"
            >
              Mês Atual
            </Button>
          )}

          <div className="flex items-center border rounded-md p-0.5 bg-muted/20">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={handlePrevMonth}
              title="Mês anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-xs font-semibold px-2 min-w-[130px] text-center">
              {monthNameCapitalized}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={handleNextMonth}
              title="Próximo mês"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-6 space-y-6">
        {/* Métricas do Mês em Preto e Branco */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg border bg-muted/20 flex flex-col justify-between">
            <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <DollarSign className="h-3.5 w-3.5 text-foreground" />
              Total Pago no Mês
            </span>
            <div className="mt-2 text-2xl font-extrabold text-foreground">
              {formatCurrencyInCents(totalMonthRevenue)}
            </div>
            <span className="text-[11px] text-muted-foreground mt-1">
              {paidSalesInMonth.length}{" "}
              {paidSalesInMonth.length === 1 ? "venda paga" : "vendas pagas"}
            </span>
          </div>

          <div className="p-4 rounded-lg border bg-muted/20 flex flex-col justify-between">
            <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <CreditCard className="h-3.5 w-3.5 text-foreground" />
              Ticket Médio
            </span>
            <div className="mt-2 text-2xl font-extrabold text-foreground">
              {formatCurrencyInCents(ticketMedio)}
            </div>
            <span className="text-[11px] text-muted-foreground mt-1">
              Valor médio por pedido pago
            </span>
          </div>

          <div className="p-4 rounded-lg border bg-muted/20 flex flex-col justify-between">
            <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-foreground" />
              Melhor Dia de Vendas
            </span>
            <div className="mt-2 text-2xl font-extrabold text-foreground">
              {bestDay && bestDay.total > 0
                ? formatCurrencyInCents(bestDay.total)
                : "—"}
            </div>
            <span className="text-[11px] text-muted-foreground mt-1">
              {bestDay && bestDay.total > 0
                ? `Dia ${bestDay.day} (${bestDay.count} ${bestDay.count === 1 ? "venda" : "vendas"})`
                : "Sem vendas pagas no mês"}
            </span>
          </div>
        </div>

        {/* Área do Gráfico de Barras Diárias */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Faturamento diário (1 a {daysInMonth})</span>
            <span>
              Pico do mês:{" "}
              <strong className="text-foreground">
                {bestDay && bestDay.total > 0
                  ? formatCurrencyInCents(bestDay.total)
                  : formatCurrencyInCents(0)}
              </strong>
            </span>
          </div>

          <TooltipProvider delayDuration={100}>
            <div className="border rounded-lg p-4 bg-muted/10">
              <div className="overflow-x-auto pb-2">
                <div className="min-w-[620px]">
                  {/* Linhas de referência e barras */}
                  <div className="h-48 flex items-end gap-1.5 pt-6 px-1 border-b">
                    {daysData.map((d) => {
                      const hasRevenue = d.total > 0;
                      const heightPercent = hasRevenue
                        ? Math.max(
                            8,
                            Math.round((d.total / maxDailyRevenue) * 100),
                          )
                        : 2;

                      return (
                        <div
                          key={d.day}
                          className="flex-1 flex flex-col items-center justify-end h-full group"
                        >
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div
                                style={{ height: `${heightPercent}%` }}
                                className={`w-full rounded-t-xs transition-all duration-200 cursor-pointer ${
                                  hasRevenue
                                    ? "bg-foreground hover:bg-foreground/75"
                                    : "bg-muted-foreground/20 hover:bg-muted-foreground/40"
                                }`}
                              />
                            </TooltipTrigger>
                            <TooltipContent side="top" className="text-center">
                              <p className="font-semibold text-xs">
                                {d.dateFormatted}
                              </p>
                              <p className="text-xs">
                                Faturamento:{" "}
                                <strong>{formatCurrencyInCents(d.total)}</strong>
                              </p>
                              <p className="text-[10px] opacity-80">
                                {d.count === 0
                                  ? "Nenhuma venda paga"
                                  : `${d.count} venda(s) paga(s)`}
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                      );
                    })}
                  </div>

                  {/* Eixo X com os dias do mês */}
                  <div className="flex items-center gap-1.5 px-1 pt-2 text-[10px] text-muted-foreground select-none">
                    {daysData.map((d) => (
                      <div
                        key={d.day}
                        className={`flex-1 text-center font-medium ${
                          d.total > 0
                            ? "text-foreground font-bold"
                            : "text-muted-foreground/60"
                        }`}
                      >
                        {d.day}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </TooltipProvider>
        </div>

        {/* Lista resumida de dias com faturamento pago */}
        {paidSalesInMonth.length > 0 ? (
          <div className="pt-2 border-t">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Detalhamento de dias com vendas recebidas em {monthNameCapitalized}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
              {daysData
                .filter((d) => d.total > 0)
                .map((d) => (
                  <div
                    key={d.day}
                    className="flex items-center justify-between p-2.5 rounded-md border bg-background text-xs"
                  >
                    <div>
                      <span className="font-semibold text-foreground">
                        Dia {d.day}
                      </span>
                      <p className="text-[11px] text-muted-foreground">
                        {d.count} {d.count === 1 ? "venda paga" : "vendas pagas"}
                      </p>
                    </div>
                    <span className="font-bold text-foreground text-sm">
                      {formatCurrencyInCents(d.total)}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        ) : (
          <div className="p-6 text-center text-xs text-muted-foreground border border-dashed rounded-lg">
            Nenhuma venda com status <strong>PAGA</strong> registrada em{" "}
            {monthNameCapitalized}.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
