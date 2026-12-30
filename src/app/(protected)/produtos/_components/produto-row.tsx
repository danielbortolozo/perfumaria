"use client";

import { Edit, Package, Trash2 } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import { useState } from "react";
import { toast } from "sonner";

import { deleteProduto } from "@/actions/delete-produto";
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
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { formatCurrencyInCents } from "@/helpers/currency";

import UpsertProdutoForm, { ProdutoComImagens } from "./upsert-produto-form";

interface ProdutoRowProps {
  produto: ProdutoComImagens;
}

const ProdutoRow = ({ produto }: ProdutoRowProps) => {
  const [isEditOpen, setIsEditOpen] = useState(false);

  const deleteProdutoAction = useAction(deleteProduto, {
    onSuccess: () => {
      toast.success("Produto excluído com sucesso.");
    },
    onError: (error) => {
      toast.error(error.error.serverError || "Erro ao excluir produto.");
    },
  });

  const handleDeleteClick = () => {
    deleteProdutoAction.execute({ id: produto.id });
  };

  return (
    <Card>
      <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 gap-4">
        <div className="flex items-center gap-3">
          {produto.imagens && produto.imagens.length > 0 ? (
            <div className="relative h-12 w-12 rounded-lg border overflow-hidden shrink-0 bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={produto.imagens[0].imagem}
                alt={produto.descricao}
                className="w-full h-full object-cover"
              />
              {produto.imagens.length > 1 && (
                <span className="absolute bottom-0.5 right-0.5 bg-black/75 text-white text-[9px] px-1 rounded font-semibold">
                  +{produto.imagens.length - 1}
                </span>
              )}
            </div>
          ) : (
            <div className="rounded-full bg-primary/10 p-2.5 text-primary shrink-0">
              <Package className="h-5 w-5" />
            </div>
          )}
          <div>
            <h3 className="font-semibold text-base">{produto.descricao}</h3>
            <p className="text-sm font-medium text-muted-foreground">
              {formatCurrencyInCents(produto.valorDoProduto)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
          <div>
            {produto.estoque <= 0 ? (
              <Badge variant="destructive">Esgotado (0)</Badge>
            ) : produto.estoque <= 5 ? (
              <Badge variant="outline" className="border-amber-500 text-amber-500">
                Baixo estoque ({produto.estoque})
              </Badge>
            ) : (
              <Badge variant="secondary">
                Estoque: {produto.estoque} un
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-1">
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Edit className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <UpsertProdutoForm
                produto={produto}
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
                  <AlertDialogTitle>Excluir produto</AlertDialogTitle>
                  <AlertDialogDescription>
                    Tem certeza de que deseja excluir o produto &quot;{produto.descricao}&quot;? Esta ação não pode ser desfeita.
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
        </div>
      </CardContent>
    </Card>
  );
};

export default ProdutoRow;
