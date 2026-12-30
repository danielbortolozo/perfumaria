"use client";

import { Edit, Mail, Phone, Trash2, User } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import { useState } from "react";
import { toast } from "sonner";

import { deleteCliente } from "@/actions/delete-cliente";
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
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { clientesTable } from "@/db/schema";

import UpsertClienteForm from "./upsert-cliente-form";

interface ClienteRowProps {
  cliente: typeof clientesTable.$inferSelect;
}

const ClienteRow = ({ cliente }: ClienteRowProps) => {
  const [isEditOpen, setIsEditOpen] = useState(false);

  const deleteClienteAction = useAction(deleteCliente, {
    onSuccess: () => {
      toast.success("Cliente excluído com sucesso.");
    },
    onError: (error) => {
      toast.error(error.error.serverError || "Erro ao excluir cliente.");
    },
  });

  const handleDeleteClick = () => {
    deleteClienteAction.execute({ id: cliente.id });
  };

  return (
    <Card>
      <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-primary/10 p-2.5 text-primary">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold text-base">{cliente.name}</h3>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground mt-0.5">
              {cliente.email && (
                <span className="flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" />
                  {cliente.email}
                </span>
              )}
              {cliente.phoneNumber && (
                <span className="flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" />
                  {cliente.phoneNumber}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center">
          <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon">
                <Edit className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <UpsertClienteForm
              cliente={cliente}
              onSuccess={() => setIsEditOpen(false)}
            />
          </Dialog>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="text-destructive">
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Excluir cliente</AlertDialogTitle>
                <AlertDialogDescription>
                  Tem certeza de que deseja excluir o cliente &quot;{cliente.name}&quot;? Esta ação não pode ser desfeita.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteClick}>
                  Excluir
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  );
};

export default ClienteRow;
