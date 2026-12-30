"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";

import UpsertProdutoForm from "./upsert-produto-form";

const AddProdutoButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Novo produto
        </Button>
      </DialogTrigger>
      <UpsertProdutoForm onSuccess={() => setIsOpen(false)} />
    </Dialog>
  );
};

export default AddProdutoButton;
