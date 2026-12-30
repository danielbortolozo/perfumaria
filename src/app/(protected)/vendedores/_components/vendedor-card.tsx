"use client";

import { Edit, Mail, Phone, Trash2, UserCheck } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import { useState } from "react";
import { toast } from "sonner";

import { deleteVendedor } from "@/actions/delete-vendedor";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { vendedoresTable } from "@/db/schema";

import UpsertVendedorForm from "./upsert-vendedor-form";

interface VendedorCardProps {
  vendedor: typeof vendedoresTable.$inferSelect;
}

const VendedorCard = ({ vendedor }: VendedorCardProps) => {
  const [isEditOpen, setIsEditOpen] = useState(false);

  const deleteVendedorAction = useAction(deleteVendedor, {
    onSuccess: () => {
      toast.success("Vendedor excluído com sucesso.");
    },
    onError: (error) => {
      toast.error(error.error.serverError || "Erro ao excluir vendedor.");
    },
  });

  const handleDeleteClick = () => {
    deleteVendedorAction.execute({ id: vendedor.id });
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <Card className="flex flex-col justify-between">
      <CardHeader className="flex flex-row items-center gap-3 space-y-0">
        <Avatar className="h-12 w-12">
          <AvatarImage src={vendedor.avatarImageUrl || undefined} />
          <AvatarFallback className="bg-primary/10 text-primary font-bold">
            {getInitials(vendedor.name)}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 overflow-hidden">
          <h3 className="font-semibold text-base truncate">{vendedor.name}</h3>
          <Badge variant="outline" className="mt-1">
            <UserCheck className="mr-1 h-3 w-3" />
            Vendedor
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-2 text-sm text-muted-foreground">
        {vendedor.email && (
          <div className="flex items-center gap-2 truncate">
            <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="truncate">{vendedor.email}</span>
          </div>
        )}
        {vendedor.phoneNumber && (
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span>{vendedor.phoneNumber}</span>
          </div>
        )}
        <div className="pt-1">
          <span className="text-xs font-semibold text-foreground">
            Comissão: {vendedor.comissaoPercentual ?? 0}%
          </span>
        </div>
      </CardContent>

      <CardFooter className="flex justify-end gap-2 border-t pt-3">
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Edit className="mr-1 h-3.5 w-3.5" />
              Editar
            </Button>
          </DialogTrigger>
          <UpsertVendedorForm
            vendedor={vendedor}
            onSuccess={() => setIsEditOpen(false)}
          />
        </Dialog>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="sm" className="text-destructive">
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir vendedor</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza de que deseja excluir o vendedor &quot;{vendedor.name}&quot;? Esta ação não pode ser desfeita.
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
      </CardFooter>
    </Card>
  );
};

export default VendedorCard;
