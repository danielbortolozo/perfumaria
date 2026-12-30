"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";

import CreateVendaForm from "./create-venda-form";

interface AddVendaButtonProps {
  clientes: { id: string; name: string }[];
  vendedores: { id: string; name: string }[];
  produtos: {
    id: string;
    descricao: string;
    valorDoProduto: number;
    estoque: number;
  }[];
}

const AddVendaButton = ({
  clientes,
  vendedores,
  produtos,
}: AddVendaButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Nova Venda
        </Button>
      </DialogTrigger>
      <CreateVendaForm
        clientes={clientes}
        vendedores={vendedores}
        produtos={produtos}
        onSuccess={() => setIsOpen(false)}
      />
    </Dialog>
  );
};

export default AddVendaButton;
