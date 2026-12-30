"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Upload, X } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { NumericFormat } from "react-number-format";
import { toast } from "sonner";
import { z } from "zod";

import { upsertProduto } from "@/actions/upsert-produto";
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
import { produtoImagemTable, produtosTable } from "@/db/schema";

const formSchema = z.object({
  descricao: z.string().trim().min(1, { message: "Descrição é obrigatória." }),
  valor: z.number().min(0.01, { message: "Valor deve ser maior que zero." }),
  estoque: z.number().int().min(0, { message: "Estoque não pode ser negativo." }),
  imagens: z.array(z.string()),
});

type FormValues = z.infer<typeof formSchema>;

export type ProdutoComImagens = typeof produtosTable.$inferSelect & {
  imagens?: (typeof produtoImagemTable.$inferSelect)[];
};

interface UpsertProdutoFormProps {
  produto?: ProdutoComImagens;
  onSuccess?: () => void;
}

const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;
        const maxDim = 1200;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/webp", 0.82));
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const UpsertProdutoForm = ({ produto, onSuccess }: UpsertProdutoFormProps) => {
  return (
    <DialogContent className="max-w-md sm:max-w-lg max-h-[90vh] overflow-y-auto">
      <ProdutoForm produto={produto} onSuccess={onSuccess} />
    </DialogContent>
  );
};

const ProdutoForm = ({ produto, onSuccess }: UpsertProdutoFormProps) => {
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      descricao: produto?.descricao ?? "",
      valor: produto ? produto.valorDoProduto / 100 : 0,
      estoque: produto?.estoque ?? 0,
      imagens: produto?.imagens?.map((i) => i.imagem) ?? [],
    },
  });

  const imagens = useWatch({
    control: form.control,
    name: "imagens",
    defaultValue: [],
  });

  const upsertProdutoAction = useAction(upsertProduto, {
    onSuccess: () => {
      toast.success(
        produto
          ? "Produto atualizado com sucesso."
          : "Produto cadastrado com sucesso.",
      );
      form.reset();
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(error.error.serverError || "Erro ao salvar produto.");
    },
  });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsProcessingImages(true);
    try {
      const newImages: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith("image/")) {
          toast.error(`O arquivo "${file.name}" não é uma imagem.`);
          continue;
        }
        const compressedBase64 = await compressImage(file);
        newImages.push(compressedBase64);
      }

      const currentImages = form.getValues("imagens") || [];
      form.setValue("imagens", [...currentImages, ...newImages], {
        shouldDirty: true,
        shouldValidate: true,
      });
    } catch {
      toast.error("Erro ao processar as imagens selecionadas.");
    } finally {
      setIsProcessingImages(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    const currentImages = form.getValues("imagens") || [];
    form.setValue(
      "imagens",
      currentImages.filter((_, idx) => idx !== indexToRemove),
      { shouldDirty: true, shouldValidate: true }
    );
  };

  const onSubmit = (values: FormValues) => {
    upsertProdutoAction.execute({
      id: produto?.id,
      descricao: values.descricao,
      valorDoProduto: Math.round(values.valor * 100),
      estoque: values.estoque,
      imagens: values.imagens,
    });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {produto ? "Editar produto" : "Adicionar produto"}
        </DialogTitle>
        <DialogDescription>
          {produto
            ? "Edite os dados deste produto."
            : "Preencha as informações para cadastrar um novo produto."}
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="descricao"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descrição do produto</FormLabel>
                <FormControl>
                  <Input placeholder="Ex: Arroz Tipo 1 - 5kg" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="valor"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Valor do produto</FormLabel>
                <FormControl>
                  <NumericFormat
                    value={field.value}
                    onValueChange={(val) => {
                      field.onChange(val.floatValue ?? 0);
                    }}
                    decimalScale={2}
                    fixedDecimalScale
                    decimalSeparator=","
                    thousandSeparator="."
                    allowNegative={false}
                    prefix="R$ "
                    customInput={Input}
                    placeholder="R$ 0,00"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="estoque"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quantidade em estoque</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={field.value}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Seção de Upload de Imagens */}
          <div className="space-y-2">
            <FormLabel>Fotos do produto (nenhuma ou várias)</FormLabel>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              multiple
              accept="image/*"
              className="hidden"
            />

            {imagens && imagens.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 pt-1">
                {imagens.map((img, index) => (
                  <div
                    key={index}
                    className="relative group aspect-square rounded-lg border overflow-hidden bg-muted"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img}
                      alt={`Foto ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      className="absolute top-1 right-1 p-1 rounded-full bg-destructive text-destructive-foreground opacity-90 hover:opacity-100 transition-opacity shadow-sm cursor-pointer"
                      title="Remover imagem"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    {index === 0 && (
                      <span className="absolute bottom-1 left-1 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded font-medium">
                        Principal
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              disabled={isProcessingImages}
              onClick={() => fileInputRef.current?.click()}
              className="w-full border-dashed flex items-center justify-center gap-2 h-14 hover:bg-accent/40 cursor-pointer"
            >
              {isProcessingImages ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  <span className="text-sm font-medium">Processando imagens...</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 text-primary" />
                  <div className="text-left">
                    <p className="text-xs font-semibold">Adicionar imagens</p>
                    <p className="text-[11px] text-muted-foreground">
                      Clique para selecionar fotos do seu aparelho
                    </p>
                  </div>
                </>
              )}
            </Button>
          </div>

          <DialogFooter>
            <Button
              type="submit"
              disabled={upsertProdutoAction.isPending || isProcessingImages}
              className="cursor-pointer"
            >
              {upsertProdutoAction.isPending ? "Salvando..." : "Salvar produto"}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  );
};

export default UpsertProdutoForm;
