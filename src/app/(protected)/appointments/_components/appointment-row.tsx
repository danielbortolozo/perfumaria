"use client";

import { CalendarIcon, ClockIcon, TrashIcon } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import { useState } from "react";
import { toast } from "sonner";

import { deleteAppointment } from "@/actions/delete-appointment";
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { formatCurrencyInCents } from "@/helpers/currency";

import type { AppointmentListItem, DoctorOption, PatientOption } from "../_types";
import UpsertAppointmentForm from "./upsert-appointment-form";

interface AppointmentRowProps {
  appointment: AppointmentListItem;
  doctors: DoctorOption[];
  patients: PatientOption[];
}

const AppointmentRow = ({
  appointment,
  doctors,
  patients,
}: AppointmentRowProps) => {
  const [isUpsertAppointmentDialogOpen, setIsUpsertAppointmentDialogOpen] =
    useState(false);
  const deleteAppointmentAction = useAction(deleteAppointment, {
    onSuccess: () => {
      toast.success("Agendamento deletado com sucesso.");
    },
    onError: () => {
      toast.error("Erro ao deletar agendamento.");
    },
  });

  const handleDeleteAppointmentClick = () => {
    deleteAppointmentAction.execute({ id: appointment.id });
  };

  const patientInitials = appointment.patient.name
    .split(" ")
    .map((name) => name[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="hover:bg-muted/50 flex items-center gap-4 p-4 transition-colors">
      <Avatar className="h-10 w-10 shrink-0">
        <AvatarFallback>{patientInitials}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">
          {appointment.patient.name}
        </p>
        <p className="text-muted-foreground truncate text-sm">
          {appointment.doctor.name} - {appointment.doctor.specialty}
        </p>
      </div>
      <div className="hidden shrink-0 items-center gap-4 md:flex">
        <Badge variant="outline">
          <CalendarIcon className="mr-1" />
          {appointment.dateLabel}
        </Badge>
        <Badge variant="outline">
          <ClockIcon className="mr-1" />
          {appointment.timeLabel}
        </Badge>
        <Badge variant="outline">
          {formatCurrencyInCents(appointment.appointmentPriceInCents)}
        </Badge>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Dialog
          open={isUpsertAppointmentDialogOpen}
          onOpenChange={setIsUpsertAppointmentDialogOpen}
        >
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              Ver detalhes
            </Button>
          </DialogTrigger>
          <UpsertAppointmentForm
            appointment={appointment}
            doctors={doctors}
            patients={patients}
            onSuccess={() => setIsUpsertAppointmentDialogOpen(false)}
          />
        </Dialog>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Deletar agendamento de ${appointment.patient.name}`}
            >
              <TrashIcon />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Tem certeza que deseja deletar esse agendamento?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Essa ação não pode ser revertida. O agendamento de{" "}
                {appointment.patient.name} em {appointment.dateLabel} às{" "}
                {appointment.timeLabel} será deletado.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteAppointmentClick}>
                Deletar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
};

export default AppointmentRow;
