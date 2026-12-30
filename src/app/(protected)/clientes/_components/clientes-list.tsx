import { clientesTable } from "@/db/schema";

import ClienteRow from "./cliente-row";

interface ClientesListProps {
  clientes: (typeof clientesTable.$inferSelect)[];
}

const ClientesList = ({ clientes }: ClientesListProps) => {
  if (clientes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground border rounded-lg border-dashed">
        <p className="text-base font-medium">Nenhum cliente cadastrado.</p>
        <p className="text-sm">Clique no botão acima para cadastrar o primeiro cliente.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {clientes.map((cliente) => (
        <ClienteRow key={cliente.id} cliente={cliente} />
      ))}
    </div>
  );
};

export default ClientesList;
