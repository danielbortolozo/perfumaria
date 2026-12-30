"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";

import UpsertClienteForm from "./upsert-cliente-form";

const AddClienteButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Novo cliente
        </Button>
      </DialogTrigger>
      <UpsertClienteForm onSuccess={() => setIsOpen(false)} />
    </Dialog>
  );
};

export default AddClienteButton;
