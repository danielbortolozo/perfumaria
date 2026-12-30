"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import { useForm } from "react-hook-form";
import { PatternFormat } from "react-number-format";
import { toast } from "sonner";
import { z } from "zod";

import { upsertCliente } from "@/actions/upsert-cliente";
import { upsertClienteSchema } from "@/actions/upsert-cliente/schema";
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
import { clientesTable } from "@/db/schema";

interface UpsertClienteFormProps {
  cliente?: typeof clientesTable.$inferSelect;
  onSuccess?: () => void;
}

const UpsertClienteForm = ({ cliente, onSuccess }: UpsertClienteFormProps) => {
  return (
    <DialogContent>
      <ClienteForm cliente={cliente} onSuccess={onSuccess} />
    </DialogContent>
  );
};

const ClienteForm = ({ cliente, onSuccess }: UpsertClienteFormProps) => {
  const form = useForm<z.infer<typeof upsertClienteSchema>>({
    resolver: zodResolver(upsertClienteSchema),
    defaultValues: {
      name: cliente?.name ?? "",
      email: cliente?.email ?? "",
      phoneNumber: cliente?.phoneNumber ?? "",
      sex: cliente?.sex ?? "male",
    },
  });

  const upsertClienteAction = useAction(upsertCliente, {
    onSuccess: () => {
      toast.success(
        cliente
          ? "Cliente atualizado com sucesso."
          : "Cliente adicionado com sucesso.",
      );
      form.reset();
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(error.error.serverError || "Erro ao salvar cliente.");
    },
  });

  const onSubmit = (values: z.infer<typeof upsertClienteSchema>) => {
    upsertClienteAction.execute({
      ...values,
      id: cliente?.id,
    });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {cliente ? "Editar cliente" : "Adicionar cliente"}
        </DialogTitle>
        <DialogDescription>
          {cliente
            ? "Edite as informações deste cliente."
            : "Preencha as informações para cadastrar um novo cliente."}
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
                  <Input placeholder="Nome completo do cliente" {...field} />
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
                    placeholder="email@cliente.com"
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
            name="sex"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Gênero</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o gênero" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="male">Masculino</SelectItem>
                    <SelectItem value="female">Feminino</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <DialogFooter>
            <Button type="submit" disabled={upsertClienteAction.isPending}>
              {upsertClienteAction.isPending ? "Salvando..." : "Salvar cliente"}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  );
};

export default UpsertClienteForm;
