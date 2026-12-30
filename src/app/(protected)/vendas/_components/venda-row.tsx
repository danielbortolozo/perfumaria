"use client";

import dayjs from "dayjs";
import {
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  Package,
  Trash2,
  User,
  UserCheck,
  XCircle,
} from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import { useState } from "react";
import { toast } from "sonner";

import { deleteVenda } from "@/actions/delete-venda";
import { updateVendaStatus } from "@/actions/update-venda-status";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrencyInCents } from "@/helpers/currency";

export interface VendaComDetalhes {
  id: string;
  data: Date;
  status: "pendente" | "paga" | "cancelada";
  valorTotal: number;
  metodoPagamento: string | null;
  observacoes: string | null;
  cliente: {
    id: string;
    name: string;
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

interface VendaRowProps {
  venda: VendaComDetalhes;
}

const VendaRow = ({ venda }: VendaRowProps) => {
  const [showItens, setShowItens] = useState(false);

  const deleteVendaAction = useAction(deleteVenda, {
    onSuccess: () => {
      toast.success("Venda cancelada e estoque estornado com sucesso.");
    },
    onError: (error) => {
      toast.error(error.error.serverError || "Erro ao cancelar venda.");
    },
  });

  const updateStatusAction = useAction(updateVendaStatus, {
    onSuccess: () => {
      toast.success("Status da venda atualizado!");
    },
    onError: (error) => {
      toast.error(error.error.serverError || "Erro ao atualizar status.");
    },
  });

  const handleMarkAsPaid = () => {
    updateStatusAction.execute({ id: venda.id, status: "paga" });
  };

  const handleDeleteClick = () => {
    deleteVendaAction.execute({ id: venda.id });
  };

  return (
    <Card className="overflow-hidden border transition-shadow hover:shadow-sm">
      <CardContent className="p-4 sm:p-5 space-y-3">
        {/* Cabeçalho da Linha */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-extrabold text-lg sm:text-xl text-primary">
                {formatCurrencyInCents(venda.valorTotal)}
              </span>

              {venda.status === "paga" && (
                <Badge variant="outline" className="border-emerald-500 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30">
                  <CheckCircle className="w-3 h-3 mr-1" /> PAGA
                </Badge>
              )}
              {venda.status === "pendente" && (
                <Badge variant="outline" className="border-amber-500 text-amber-600 bg-amber-50 dark:bg-amber-950/30 font-semibold animate-pulse">
                  <Clock className="w-3 h-3 mr-1" /> PENDENTE
                </Badge>
              )}
              {venda.status === "cancelada" && (
                <Badge variant="outline" className="border-rose-500 text-rose-600 bg-rose-50 dark:bg-rose-950/30">
                  <XCircle className="w-3 h-3 mr-1" /> CANCELADA
                </Badge>
              )}

              {venda.metodoPagamento && (
                <Badge variant="secondary" className="font-normal text-xs">
                  {venda.metodoPagamento}
                </Badge>
              )}

              <span className="text-xs text-muted-foreground ml-auto sm:ml-0">
                {dayjs(venda.data).format("DD/MM/YYYY [às] HH:mm")}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground pt-0.5">
              <span className="flex items-center gap-1.5 font-medium text-foreground">
                <User className="h-4 w-4 text-primary shrink-0" />
                Cliente: <strong className="text-foreground">{venda.cliente.name}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <UserCheck className="h-4 w-4 shrink-0 text-muted-foreground" />
                Vendedor: <span>{venda.vendedor.name}</span>
              </span>
            </div>
          </div>

          {/* Ações da Venda */}
          <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
            {venda.status === "pendente" && (
              <Button
                variant="default"
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8"
                onClick={handleMarkAsPaid}
                disabled={updateStatusAction.isPending}
              >
                <CheckCircle className="mr-1 h-3.5 w-3.5" />
                {updateStatusAction.isPending ? "Atualizando..." : "Marcar como Paga"}
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowItens(!showItens)}
              className="text-xs h-8"
            >
              <Package className="mr-1 h-3.5 w-3.5" />
              {venda.itens.length} {venda.itens.length === 1 ? "produto" : "produtos"}
              {showItens ? (
                <ChevronUp className="ml-1 h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="ml-1 h-3.5 w-3.5" />
              )}
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:bg-destructive/10 h-8 w-8"
                  title="Cancelar e estornar venda"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancelar venda</AlertDialogTitle>
                  <AlertDialogDescription>
                    Tem certeza de que deseja cancelar esta venda de{" "}
                    <strong>{formatCurrencyInCents(venda.valorTotal)}</strong> para o cliente{" "}
                    <strong>{venda.cliente.name}</strong>?
                    <br />
                    <br />
                    ⚠️ <em>Os produtos serão automaticamente devolvidos ao estoque.</em>
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Voltar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDeleteClick} className="bg-destructive hover:bg-destructive/90">
                    Confirmar Cancelamento
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        {venda.observacoes && (
          <div className="text-xs text-muted-foreground bg-muted/30 border rounded-md p-2.5">
            <strong>Observações:</strong> {venda.observacoes}
          </div>
        )}

        {/* Tabela de Produtos Acoplada */}
        {showItens && (
          <div className="border-t pt-3 mt-3 space-y-2 bg-muted/10 p-3 rounded-lg border">
            <h5 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Package className="h-3.5 w-3.5" /> Detalhes dos Itens Vendidos:
            </h5>
            <div className="space-y-1.5">
              {venda.itens.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between text-sm py-1.5 px-2 rounded bg-background border gap-1"
                >
                  <div className="font-medium text-foreground flex items-center gap-2">
                    <Badge variant="outline" className="font-semibold">
                      {item.quantidade}x
                    </Badge>
                    <span>{item.produto.descricao}</span>
                  </div>

                  <div className="text-right text-xs text-muted-foreground flex items-center justify-between sm:justify-end gap-3">
                    <span>
                      Unitário: {formatCurrencyInCents(item.valorUnitario)}
                    </span>
                    <span className="font-bold text-sm text-foreground">
                      Subtotal: {formatCurrencyInCents(item.valorTotal)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default VendaRow;
