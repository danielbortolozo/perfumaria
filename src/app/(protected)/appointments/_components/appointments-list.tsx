"use client";

import { CalendarDaysIcon } from "lucide-react";

import type { AppointmentListItem, DoctorOption, PatientOption } from "../_types";
import AppointmentRow from "./appointment-row";

interface AppointmentsListProps {
  appointments: AppointmentListItem[];
  doctors: DoctorOption[];
  patients: PatientOption[];
}

const AppointmentsList = ({
  appointments,
  doctors,
  patients,
}: AppointmentsListProps) => {
  if (appointments.length === 0) {
    return (
      <div className="text-muted-foreground flex flex-col items-center justify-center gap-1 rounded-md border border-dashed p-12 text-center">
        <CalendarDaysIcon className="size-6" />
        <p className="text-sm font-medium">Nenhum agendamento cadastrado</p>
        <p className="text-sm">
          Adicione o primeiro agendamento da sua clínica.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y rounded-md border">
      {appointments.map((appointment) => (
        <AppointmentRow
          key={appointment.id}
          appointment={appointment}
          doctors={doctors}
          patients={patients}
        />
      ))}
    </div>
  );
};

export default AppointmentsList;
