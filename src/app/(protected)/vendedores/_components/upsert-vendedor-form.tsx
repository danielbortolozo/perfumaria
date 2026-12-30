"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import { useForm } from "react-hook-form";
import { PatternFormat } from "react-number-format";
import { toast } from "sonner";
import { z } from "zod";

import { upsertVendedor } from "@/actions/upsert-vendedor";
import { upsertVendedorSchema } from "@/actions/upsert-vendedor/schema";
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
import { vendedoresTable } from "@/db/schema";

interface UpsertVendedorFormProps {
  vendedor?: typeof vendedoresTable.$inferSelect;
  onSuccess?: () => void;
}

const UpsertVendedorForm = ({ vendedor, onSuccess }: UpsertVendedorFormProps) => {
  return (
    <DialogContent>
      <VendedorForm vendedor={vendedor} onSuccess={onSuccess} />
    </DialogContent>
  );
};

const VendedorForm = ({ vendedor, onSuccess }: UpsertVendedorFormProps) => {
  const form = useForm<z.infer<typeof upsertVendedorSchema>>({
    resolver: zodResolver(upsertVendedorSchema),
    defaultValues: {
      name: vendedor?.name ?? "",
      email: vendedor?.email ?? "",
      phoneNumber: vendedor?.phoneNumber ?? "",
      comissaoPercentual: vendedor?.comissaoPercentual ?? 0,
      avatarImageUrl: vendedor?.avatarImageUrl ?? "",
    },
  });

  const upsertVendedorAction = useAction(upsertVendedor, {
    onSuccess: () => {
      toast.success(
        vendedor
          ? "Vendedor atualizado com sucesso."
          : "Vendedor cadastrado com sucesso.",
      );
      form.reset();
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(error.error.serverError || "Erro ao salvar vendedor.");
    },
  });

  const onSubmit = (values: z.infer<typeof upsertVendedorSchema>) => {
    upsertVendedorAction.execute({
      ...values,
      id: vendedor?.id,
    });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {vendedor ? "Editar vendedor" : "Adicionar vendedor"}
        </DialogTitle>
        <DialogDescription>
          {vendedor
            ? "Edite as informações deste vendedor."
            : "Preencha as informações para cadastrar um novo vendedor."}
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome</FormLabel>
                <FormControl>
                  <Input placeholder="Nome completo" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>E-mail</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="email@empresa.com"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phoneNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Telefone / WhatsApp</FormLabel>
                <FormControl>
                  <PatternFormat
                    format="(##) #####-####"
                    mask="_"
                    customInput={Input}
                    placeholder="(00) 00000-0000"
                    value={field.value}
                    onValueChange={(values) => {
                      field.onChange(values.value);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="comissaoPercentual"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Comissão (%)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="Ex: 5"
                    value={field.value}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <DialogFooter>
            <Button type="submit" disabled={upsertVendedorAction.isPending}>
              {upsertVendedorAction.isPending
                ? "Salvando..."
                : "Salvar vendedor"}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  );
};

export default UpsertVendedorForm;
