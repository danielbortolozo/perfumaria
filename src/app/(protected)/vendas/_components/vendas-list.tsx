"use client";

import { CheckCircle2, Clock, ListFilter } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import VendaRow, { VendaComDetalhes } from "./venda-row";

interface VendasListProps {
  vendas: VendaComDetalhes[];
}

const VendasList = ({ vendas }: VendasListProps) => {
  const [filter, setFilter] = useState<"todas" | "pendente" | "paga">("todas");

  if (vendas.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground border rounded-xl border-dashed bg-muted/10">
        <p className="text-base font-semibold text-foreground">Nenhuma venda registrada ainda.</p>
        <p className="text-sm mt-1 max-w-sm">
          Clique no botão &quot;Nova Venda&quot; acima para registrar seu primeiro pedido com múltiplos produtos e saída de estoque.
        </p>
      </div>
    );
  }

  const pendentesCount = vendas.filter((v) => v.status === "pendente").length;
  const pagasCount = vendas.filter((v) => v.status === "paga").length;

  const filteredVendas = vendas.filter((v) => {
    if (filter === "todas") return true;
    return v.status === filter;
  });

  return (
    <div className="space-y-4">
      {/* Filtros de Vendas */}
      <div className="flex flex-wrap items-center gap-2 border-b pb-3">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mr-2 font-medium">
          <ListFilter className="h-4 w-4" />
          Filtrar por:
        </div>

        <Button
          variant={filter === "todas" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("todas")}
          className="text-xs h-8"
        >
          Todas ({vendas.length})
        </Button>

        <Button
          variant={filter === "pendente" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("pendente")}
          className={`text-xs h-8 ${filter !== "pendente" && pendentesCount > 0 ? "border-amber-500 text-amber-600" : ""}`}
        >
          <Clock className="w-3 h-3 mr-1" />
          Pendentes ({pendentesCount})
        </Button>

        <Button
          variant={filter === "paga" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilter("paga")}
          className={`text-xs h-8 ${filter !== "paga" ? "text-emerald-600" : ""}`}
        >
          <CheckCircle2 className="w-3 h-3 mr-1" />
          Pagas ({pagasCount})
        </Button>
      </div>

      {filteredVendas.length === 0 ? (
        <div className="p-8 text-center text-muted-foreground border rounded-lg bg-muted/10">
          Nenhuma venda encontrada com o filtro selecionado.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredVendas.map((venda) => (
            <VendaRow key={venda.id} venda={venda} />
          ))}
        </div>
      )}
    </div>
  );
};

export default VendasList;
