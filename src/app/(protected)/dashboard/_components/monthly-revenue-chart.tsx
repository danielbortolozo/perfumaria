"use client";

import "dayjs/locale/pt-br";

import dayjs from "dayjs";
import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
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

  // Vendas pagas no mês/ano selecionado
  const paidSalesInMonth = useMemo(() => {
    return vendas.filter((v) => {
      if (v.status !== "paga") return false;
      const d = dayjs(v.data);
      return (
        d.month() === selectedDate.month() && d.year() === selectedDate.year()
      );
    });
  }, [vendas, selectedDate]);

  // Vendas pendentes no mês/ano selecionado
  const pendingSalesInMonth = useMemo(() => {
    return vendas.filter((v) => {
      if (v.status !== "pendente") return false;
      const d = dayjs(v.data);
      return (
        d.month() === selectedDate.month() && d.year() === selectedDate.year()
      );
    });
  }, [vendas, selectedDate]);

  // Total pago no mês
  const totalMonthPaid = useMemo(() => {
    return paidSalesInMonth.reduce((acc, v) => acc + v.valorTotal, 0);
  }, [paidSalesInMonth]);

  // Total pendente no mês
  const totalMonthPending = useMemo(() => {
    return pendingSalesInMonth.reduce((acc, v) => acc + v.valorTotal, 0);
  }, [pendingSalesInMonth]);

  // Total geral do mês (pagas + pendentes)
  const totalMonthAll = useMemo(() => {
    return totalMonthPaid + totalMonthPending;
  }, [totalMonthPaid, totalMonthPending]);

  const totalSalesCount = paidSalesInMonth.length + pendingSalesInMonth.length;

  const daysInMonth = selectedDate.daysInMonth();

  // Agrupamento diário com valores pagos e pendentes
  const daysData = useMemo(() => {
    return Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const paidOnDay = paidSalesInMonth.filter(
        (v) => dayjs(v.data).date() === day,
      );
      const pendingOnDay = pendingSalesInMonth.filter(
        (v) => dayjs(v.data).date() === day,
      );

      const paidTotal = paidOnDay.reduce((acc, v) => acc + v.valorTotal, 0);
      const pendingTotal = pendingOnDay.reduce(
        (acc, v) => acc + v.valorTotal,
        0,
      );

      return {
        day,
        dateFormatted: selectedDate.date(day).format("DD/MM/YYYY"),
        paidTotal,
        paidCount: paidOnDay.length,
        pendingTotal,
        pendingCount: pendingOnDay.length,
        dayTotal: paidTotal + pendingTotal,
      };
    });
  }, [paidSalesInMonth, pendingSalesInMonth, selectedDate, daysInMonth]);

  // Maior valor diário para a escala das barras
  const maxDailyValue = useMemo(() => {
    const max = Math.max(
      ...daysData.map((d) => Math.max(d.paidTotal, d.pendingTotal)),
      0,
    );
    return max > 0 ? max : 10000;
  }, [daysData]);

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
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-foreground" />
              Faturamento do Mês
            </CardTitle>
            <div className="flex items-center gap-1.5">
              <Badge
                variant="outline"
                className="text-xs border-emerald-500/50 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 flex items-center gap-1"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                Recebidas
              </Badge>
              <Badge
                variant="outline"
                className="text-xs border-amber-500/50 text-amber-600 bg-amber-50 dark:bg-amber-950/30 flex items-center gap-1"
              >
                <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                Pendentes
              </Badge>
            </div>
          </div>
          <CardDescription className="text-xs sm:text-sm mt-1">
            Receitas recebidas e pendentes diárias em {monthNameCapitalized}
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
        {/* Métricas do Mês: Total Geral, Vendas Recebidas (Verde) e Vendas Pendentes (Laranja) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Card 1: Total do Mês */}
          <div className="p-4 rounded-lg border bg-muted/20 flex flex-col justify-between">
            <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <DollarSign className="h-3.5 w-3.5 text-foreground" />
              Total do Mês (Geral)
            </span>
            <div className="mt-2 text-2xl font-extrabold text-foreground">
              {formatCurrencyInCents(totalMonthAll)}
            </div>
            <span className="text-[11px] text-muted-foreground mt-1">
              {totalSalesCount}{" "}
              {totalSalesCount === 1 ? "venda registrada" : "vendas registradas"}
            </span>
          </div>

          {/* Card 2: Vendas Recebidas (Verde) */}
          <div className="p-4 rounded-lg border border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/20 flex flex-col justify-between shadow-xs">
            <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              Vendas Recebidas
            </span>
            <div className="mt-2 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {formatCurrencyInCents(totalMonthPaid)}
            </div>
            <span className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80 mt-1 font-medium">
              {paidSalesInMonth.length}{" "}
              {paidSalesInMonth.length === 1 ? "venda paga" : "vendas pagas"}
            </span>
          </div>

          {/* Card 3: Vendas Pendentes (Laranja) */}
          <div className="p-4 rounded-lg border border-amber-500/30 bg-amber-50/60 dark:bg-amber-950/20 flex flex-col justify-between shadow-xs">
            <span className="text-xs font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              Vendas Pendentes
            </span>
            <div className="mt-2 text-2xl font-extrabold text-amber-600 dark:text-amber-400">
              {formatCurrencyInCents(totalMonthPending)}
            </div>
            <span className="text-[11px] text-amber-700/80 dark:text-amber-400/80 mt-1 font-medium">
              {pendingSalesInMonth.length}{" "}
              {pendingSalesInMonth.length === 1
                ? "venda aguardando"
                : "vendas aguardando"}
            </span>
          </div>
        </div>

        {/* Área do Gráfico com Barras Verdes (Recebidas) e Laranja (Pendentes) */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between text-xs text-muted-foreground gap-2">
            <span>Faturamento diário (Dias 1 a {daysInMonth})</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" />
                Recebidas
              </span>
              <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 inline-block" />
                Pendentes
              </span>
            </div>
          </div>

          <TooltipProvider delayDuration={100}>
            <div className="border rounded-lg p-4 bg-muted/10">
              <div className="overflow-x-auto pb-2">
                <div className="min-w-[640px]">
                  {/* Linhas de referência e barras duplas por dia */}
                  <div className="h-48 flex items-end gap-1.5 pt-6 px-1 border-b">
                    {daysData.map((d) => {
                      const hasPaid = d.paidTotal > 0;
                      const hasPending = d.pendingTotal > 0;

                      const paidHeightPercent = hasPaid
                        ? Math.max(
                            8,
                            Math.round((d.paidTotal / maxDailyValue) * 100),
                          )
                        : 2;

                      const pendingHeightPercent = hasPending
                        ? Math.max(
                            8,
                            Math.round((d.pendingTotal / maxDailyValue) * 100),
                          )
                        : 2;

                      return (
                        <div
                          key={d.day}
                          className="flex-1 flex flex-col items-center justify-end h-full group"
                        >
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="w-full flex items-end justify-center gap-[2px] h-full cursor-pointer py-1">
                                {/* Barra Verde (Recebidas) */}
                                <div
                                  style={{ height: `${paidHeightPercent}%` }}
                                  className={`flex-1 rounded-t-xs transition-all duration-200 ${
                                    hasPaid
                                      ? "bg-emerald-500 hover:bg-emerald-600"
                                      : "bg-muted-foreground/15"
                                  }`}
                                />
                                {/* Barra Laranja (Pendentes) */}
                                <div
                                  style={{ height: `${pendingHeightPercent}%` }}
                                  className={`flex-1 rounded-t-xs transition-all duration-200 ${
                                    hasPending
                                      ? "bg-amber-500 hover:bg-amber-600"
                                      : "bg-muted-foreground/15"
                                  }`}
                                />
                              </div>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="text-center min-w-[150px]">
                              <p className="font-semibold text-xs border-b pb-1 mb-1">
                                {d.dateFormatted}
                              </p>
                              <div className="space-y-1 text-xs">
                                <div className="flex items-center justify-between gap-2 text-emerald-600 dark:text-emerald-400">
                                  <span className="flex items-center gap-1 font-medium">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                                    Recebido:
                                  </span>
                                  <span className="font-bold">
                                    {formatCurrencyInCents(d.paidTotal)}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between gap-2 text-amber-600 dark:text-amber-400">
                                  <span className="flex items-center gap-1 font-medium">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
                                    Pendente:
                                  </span>
                                  <span className="font-bold">
                                    {formatCurrencyInCents(d.pendingTotal)}
                                  </span>
                                </div>
                                <div className="text-[10px] text-muted-foreground border-t pt-1 flex justify-between">
                                  <span>Total do dia:</span>
                                  <span className="font-semibold text-foreground">
                                    {formatCurrencyInCents(d.dayTotal)}
                                  </span>
                                </div>
                              </div>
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
                          d.dayTotal > 0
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

        {/* Lista resumida de dias com movimentação (recebida ou pendente) */}
        {daysData.some((d) => d.dayTotal > 0) ? (
          <div className="pt-2 border-t">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Detalhamento de dias com movimentação em {monthNameCapitalized}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
              {daysData
                .filter((d) => d.dayTotal > 0)
                .map((d) => (
                  <div
                    key={d.day}
                    className="flex flex-col gap-1 p-2.5 rounded-md border bg-background text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-foreground">
                        Dia {d.day}
                      </span>
                      <span className="font-extrabold text-foreground text-xs">
                        {formatCurrencyInCents(d.dayTotal)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-1 border-t">
                      {d.paidTotal > 0 ? (
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                          Pago: {formatCurrencyInCents(d.paidTotal)}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">Pago: R$ 0,00</span>
                      )}

                      {d.pendingTotal > 0 && (
                        <span className="text-amber-600 dark:text-amber-400 font-medium">
                          Pend.: {formatCurrencyInCents(d.pendingTotal)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ) : (
          <div className="p-6 text-center text-xs text-muted-foreground border border-dashed rounded-lg">
            Nenhuma venda registrada em {monthNameCapitalized}.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
