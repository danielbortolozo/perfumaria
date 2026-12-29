"use client";

import { SearchIcon, UsersRoundIcon } from "lucide-react";
import { useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import { patientsTable } from "@/db/schema";

import PatientRow from "./patient-row";

interface PatientsListProps {
  patients: (typeof patientsTable.$inferSelect)[];
}

const normalizeText = (value: string) => {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
};

const PatientsList = ({ patients }: PatientsListProps) => {
  const [search, setSearch] = useState("");

  const normalizedSearch = normalizeText(search);
  const filteredPatients = useMemo(() => {
    if (!normalizedSearch) {
      return patients;
    }
    return patients.filter((patient) =>
      normalizeText(patient.name).includes(normalizedSearch),
    );
  }, [patients, normalizedSearch]);

  if (patients.length === 0) {
    return (
      <div className="text-muted-foreground flex flex-col items-center justify-center gap-1 rounded-md border border-dashed p-12 text-center">
        <UsersRoundIcon className="size-6" />
        <p className="text-sm font-medium">Nenhum paciente cadastrado</p>
        <p className="text-sm">
          Adicione o primeiro paciente da sua clínica.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative max-w-sm">
        <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar por nome do paciente"
          aria-label="Buscar por nome do paciente"
          className="pl-9"
        />
      </div>
      {filteredPatients.length === 0 ? (
        <div className="text-muted-foreground flex flex-col items-center justify-center gap-1 rounded-md border border-dashed p-12 text-center">
          <p className="text-sm font-medium">Nenhum paciente encontrado</p>
          <p className="text-sm">
            Nenhum resultado para a busca por &quot;{search}&quot;.
          </p>
        </div>
      ) : (
        <div className="divide-y rounded-md border">
          {filteredPatients.map((patient) => (
            <PatientRow key={patient.id} patient={patient} />
          ))}
        </div>
      )}
    </div>
  );
};

export default PatientsList;
