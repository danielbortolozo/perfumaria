import { vendedoresTable } from "@/db/schema";

import VendedorCard from "./vendedor-card";

interface VendedoresListProps {
  vendedores: (typeof vendedoresTable.$inferSelect)[];
}

const VendedoresList = ({ vendedores }: VendedoresListProps) => {
  if (vendedores.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground border rounded-lg border-dashed">
        <p className="text-base font-medium">Nenhum vendedor cadastrado.</p>
        <p className="text-sm">Clique no botão acima para cadastrar o primeiro vendedor da sua equipe.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {vendedores.map((vendedor) => (
        <VendedorCard key={vendedor.id} vendedor={vendedor} />
      ))}
    </div>
  );
};

export default VendedoresList;
