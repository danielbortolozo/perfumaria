"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Clock, Plus, Trash2 } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { createVenda } from "@/actions/create-venda";
import { createVendaSchema } from "@/actions/create-venda/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrencyInCents } from "@/helpers/currency";

interface CreateVendaFormProps {
  clientes: { id: string; name: string }[];
  vendedores: { id: string; name: string }[];
  produtos: {
    id: string;
    descricao: string;
    valorDoProduto: number;
    estoque: number;
  }[];
  onSuccess?: () => void;
}

const CreateVendaForm = ({
  clientes,
  vendedores,
  produtos,
  onSuccess,
}: CreateVendaFormProps) => {
  return (
    <DialogContent className="sm:max-w-2xl w-[95vw] max-h-[90vh] flex flex-col p-4 sm:p-6 overflow-hidden">
      <VendaForm
        clientes={clientes}
        vendedores={vendedores}
        produtos={produtos}
        onSuccess={onSuccess}
      />
    </DialogContent>
  );
};

const VendaForm = ({
  clientes,
  vendedores,
  produtos,
  onSuccess,
}: CreateVendaFormProps) => {
  const form = useForm<z.infer<typeof createVendaSchema>>({
    resolver: zodResolver(createVendaSchema),
    defaultValues: {
      clienteId: "",
      vendedorId: "",
      status: "paga",
      metodoPagamento: "PIX",
      observacoes: "",
      itens: [
        {
          produtoId: "",
          quantidade: 1,
          valorUnitario: 0,
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "itens",
  });

  const watchedItens = form.watch("itens");
  const watchedStatus = form.watch("status");

  const totalVenda = watchedItens.reduce((acc, item) => {
    const qtd = Number(item.quantidade) || 0;
    const preco = Number(item.valorUnitario) || 0;
    return acc + qtd * preco;
  }, 0);

  const totalItens = watchedItens.reduce((acc, item) => {
    return acc + (Number(item.quantidade) || 0);
  }, 0);

  const createVendaAction = useAction(createVenda, {
    onSuccess: () => {
      toast.success(
        watchedStatus === "pendente"
          ? "Venda registrada com status PENDENTE!"
          : "Venda registrada e paga com sucesso!",
      );
      form.reset();
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(error.error.serverError || "Erro ao registrar venda.");
    },
  });

  const handleSelectProduto = (index: number, produtoId: string) => {
    const produto = produtos.find((p) => p.id === produtoId);
    if (produto) {
      form.setValue(`itens.${index}.produtoId`, produto.id);
      form.setValue(`itens.${index}.valorUnitario`, produto.valorDoProduto);
    }
  };

  const onSubmit = (values: z.infer<typeof createVendaSchema>) => {
    createVendaAction.execute(values);
  };

  return (
    <>
      <DialogHeader className="pb-2 border-b">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <DialogTitle className="text-xl sm:text-2xl font-bold flex items-center gap-2">
              Registrar Venda
              {watchedStatus === "pendente" ? (
                <Badge variant="outline" className="border-foreground/40 text-foreground">
                  <Clock className="w-3 h-3 mr-1" /> PENDENTE
                </Badge>
              ) : (
                <Badge variant="outline" className="border-foreground text-foreground font-semibold">
                  <CheckCircle2 className="w-3 h-3 mr-1" /> PAGA
                </Badge>
              )}
            </DialogTitle>
            <DialogDescription className="text-sm">
              Preencha os dados do pedido, selecione os produtos e defina o status da cobrança.
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex-1 overflow-y-auto overflow-x-hidden pr-1 py-4 space-y-6"
        >
          {/* Seção 1: Dados Principais */}
          <div className="bg-muted/30 border rounded-xl p-4 sm:p-5 space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              1. Dados do Pedido
            </h3>

            <div className="flex flex-col gap-4">
              <FormField
                control={form.control}
                name="clienteId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Cliente *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="h-10 w-full">
                          <SelectValue placeholder="Selecione o cliente" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {clientes.length === 0 ? (
                          <div className="p-2 text-xs text-muted-foreground text-center">
                            Nenhum cliente cadastrado
                          </div>
                        ) : (
                          clientes.map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.name}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="vendedorId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Vendedor *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="h-10 w-full">
                          <SelectValue placeholder="Selecione o vendedor" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {vendedores.length === 0 ? (
                          <div className="p-2 text-xs text-muted-foreground text-center">
                            Nenhum vendedor cadastrado
                          </div>
                        ) : (
                          vendedores.map((v) => (
                            <SelectItem key={v.id} value={v.id}>
                              {v.name}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Status do Pagamento *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="h-10 w-full">
                          <SelectValue placeholder="Status da venda" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="paga">
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-foreground" />
                            <span>PAGA (Finalizada)</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="pendente">
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full border border-foreground bg-transparent" />
                            <span>PENDENTE (Aguardando)</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="metodoPagamento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Forma de Pagamento</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="h-10 w-full">
                          <SelectValue placeholder="Selecione a forma" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="PIX">PIX</SelectItem>
                        <SelectItem value="Dinheiro">Dinheiro</SelectItem>
                        <SelectItem value="Cartão de Crédito">Cartão de Crédito</SelectItem>
                        <SelectItem value="Cartão de Débito">Cartão de Débito</SelectItem>
                        <SelectItem value="Boleto">Boleto Bancário</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="observacoes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Observações adicionais</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ex: Entrega prevista para amanhã, cliente retirar na loja..."
                        className="h-10"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Seção 2: Itens da Venda */}
          <div className="bg-background border rounded-xl p-4 sm:p-5 space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  2. Produtos da Venda
                </h3>
                <p className="text-xs text-muted-foreground">
                  Adicione os produtos com suas respectivas quantidades
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="self-start sm:self-auto cursor-pointer"
                onClick={() =>
                  append({ produtoId: "", quantidade: 1, valorUnitario: 0 })
                }
              >
                <Plus className="mr-1 h-4 w-4" />
                Adicionar Outro Produto
              </Button>
            </div>

            {produtos.length === 0 ? (
              <div className="p-6 text-center border border-dashed rounded-lg text-muted-foreground">
                <AlertCircle className="h-6 w-6 mx-auto mb-2 text-foreground" />
                <p className="font-medium text-sm">Nenhum produto cadastrado no estoque.</p>
                <p className="text-xs mt-1">Cadastre produtos na aba Produtos antes de registrar uma venda.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {fields.map((fieldItem, index) => {
                  const selectedProdutoId = watchedItens[index]?.produtoId;
                  const produtoSelected = produtos.find(
                    (p) => p.id === selectedProdutoId,
                  );
                  const precoUn = watchedItens[index]?.valorUnitario || 0;
                  const qtd = watchedItens[index]?.quantidade || 1;
                  const itemTotal = qtd * precoUn;

                  return (
                    <div
                      key={fieldItem.id}
                      className="p-3 sm:p-4 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors space-y-3"
                    >
                      {/* Seleção de produto em linha inteira */}
                      <div>
                        <label className="text-xs font-semibold text-muted-foreground mb-1 block">
                          Produto #{index + 1}
                        </label>
                        <Select
                          value={selectedProdutoId}
                          onValueChange={(val) => handleSelectProduto(index, val)}
                        >
                          <SelectTrigger className="h-10 bg-background w-full">
                            <SelectValue placeholder="Selecione um produto do catálogo" />
                          </SelectTrigger>
                          <SelectContent>
                            {produtos.map((p) => (
                              <SelectItem key={p.id} value={p.id}>
                                <div className="flex items-center justify-between gap-4 w-full">
                                  <span>{p.descricao}</span>
                                  <span className="text-xs font-semibold text-muted-foreground">
                                    {formatCurrencyInCents(p.valorDoProduto)} | Estoque: {p.estoque}
                                  </span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Quantidade e Preço Unitário debaixo do produto */}
                      <div className="grid grid-cols-2 gap-3 items-end">
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <label className="text-xs font-semibold text-muted-foreground">
                              Quantidade
                            </label>
                            {produtoSelected && (
                              <span className="text-[11px] text-muted-foreground">
                                Disp: {produtoSelected.estoque}
                              </span>
                            )}
                          </div>
                          <Input
                            type="number"
                            min="1"
                            max={produtoSelected ? Math.max(produtoSelected.estoque, 1) : 9999}
                            value={qtd}
                            onChange={(e) =>
                              form.setValue(
                                `itens.${index}.quantidade`,
                                Math.max(1, Number(e.target.value)),
                              )
                            }
                            className="h-10 bg-background"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-muted-foreground mb-1 block">
                            Preço Unitário
                          </label>
                          <div className="h-10 px-3 flex items-center rounded-md border bg-muted/50 text-sm font-medium">
                            {formatCurrencyInCents(precoUn)}
                          </div>
                        </div>
                      </div>

                      {/* Subtotal e botão Remover */}
                      <div className="flex items-center justify-between pt-2 border-t border-muted/50">
                        <div className="flex items-center gap-2">
                          <span className="text-xs uppercase font-semibold text-muted-foreground">
                            Subtotal:
                          </span>
                          <span className="text-base font-bold text-foreground">
                            {formatCurrencyInCents(itemTotal)}
                          </span>
                        </div>

                        {fields.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:bg-destructive/10 h-8 px-2 text-xs cursor-pointer"
                            onClick={() => remove(index)}
                            title="Remover produto"
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            Remover item
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Resumo Total da Venda */}
            <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-muted/40 rounded-lg border gap-3 mt-4">
              <div className="text-sm text-muted-foreground text-center sm:text-left">
                <span>Total de produtos: </span>
                <strong className="text-foreground">{totalItens} un</strong> em{" "}
                <strong className="text-foreground">{fields.length} item(ns)</strong>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-base font-semibold">Valor Total:</span>
                <span className="text-2xl font-extrabold text-primary">
                  {formatCurrencyInCents(totalVenda)}
                </span>
              </div>
            </div>
          </div>

          <DialogFooter className="pt-2 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
            <Button
              type="submit"
              size="lg"
              disabled={createVendaAction.isPending || totalVenda <= 0}
              className="w-full sm:w-auto font-semibold px-8 h-12 text-base"
            >
              {createVendaAction.isPending ? (
                "Finalizando..."
              ) : watchedStatus === "pendente" ? (
                `Salvar Venda Pendente (${formatCurrencyInCents(totalVenda)})`
              ) : (
                `Concluir Venda Paga (${formatCurrencyInCents(totalVenda)})`
              )}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  );
};

export default CreateVendaForm;
