import ProdutoRow from "./produto-row";
import { ProdutoComImagens } from "./upsert-produto-form";

interface ProdutosListProps {
  produtos: ProdutoComImagens[];
}

const ProdutosList = ({ produtos }: ProdutosListProps) => {
  if (produtos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground border rounded-lg border-dashed">
        <p className="text-base font-medium">Nenhum produto cadastrado.</p>
        <p className="text-sm">Clique no botão acima para adicionar seu primeiro produto.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {produtos.map((produto) => (
        <ProdutoRow key={produto.id} produto={produto} />
      ))}
    </div>
  );
};

export default ProdutosList;
