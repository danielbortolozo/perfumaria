"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import dayjs from "dayjs";
import { useAction } from "next-safe-action/hooks";
import { useForm } from "react-hook-form";
import { NumericFormat } from "react-number-format";
import { toast } from "sonner";
import { z } from "zod";

import { upsertAppointment } from "@/actions/upsert-appointment";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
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
  FormDescription,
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

import { appointmentTimeSlots } from "../_constants";
import type { AppointmentListItem, DoctorOption, PatientOption } from "../_types";

const formSchema = z.object({
  doctorId: z.string().min(1, {
    message: "Médico é obrigatório.",
  }),
  patientId: z.string().min(1, {
    message: "Paciente é obrigatório.",
  }),
  date: z.date({
    message: "Data é obrigatória.",
  }),
  time: z.string().min(1, {
    message: "Horário é obrigatório.",
  }),
  appointmentPrice: z.number().min(1, {
    message: "Valor da consulta é obrigatório.",
  }),
});

interface UpsertAppointmentFormProps {
  appointment?: AppointmentListItem;
  doctors: DoctorOption[];
  patients: PatientOption[];
  onSuccess?: () => void;
}

const UpsertAppointmentForm = ({
  appointment,
  doctors,
  patients,
  onSuccess,
}: UpsertAppointmentFormProps) => {
  return (
    <DialogContent className="max-h-[90vh] overflow-y-auto">
      <AppointmentForm
        appointment={appointment}
        doctors={doctors}
        patients={patients}
        onSuccess={onSuccess}
      />
    </DialogContent>
  );
};

const AppointmentForm = ({
  appointment,
  doctors,
  patients,
  onSuccess,
}: UpsertAppointmentFormProps) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      doctorId: appointment?.doctor.id ?? "",
      patientId: appointment?.patient.id ?? "",
      date: appointment ? dayjs(appointment.date).toDate() : new Date(),
      time: appointment ? appointment.date.slice(11, 16) : "",
      appointmentPrice: appointment ? appointment.appointmentPriceInCents / 100 : 0,
    },
  });

  const upsertAppointmentAction = useAction(upsertAppointment, {
    onSuccess: () => {
      toast.success(
        appointment
          ? "Agendamento atualizado com sucesso."
          : "Agendamento adicionado com sucesso.",
      );
      form.reset();
      onSuccess?.();
    },
    onError: () => {
      toast.error(
        appointment
          ? "Erro ao atualizar agendamento."
          : "Erro ao adicionar agendamento.",
      );
    },
  });

  const selectedDoctorId = form.watch("doctorId");
  const isPriceEnabled = Boolean(selectedDoctorId);

  const handleDoctorChange = (doctorId: string) => {
    const doctor = doctors.find((item) => item.id === doctorId);
    if (doctor) {
      form.setValue("appointmentPrice", doctor.appointmentPriceInCents / 100, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const [hour, minute] = values.time.split(":");
    const date = dayjs(values.date)
      .hour(Number(hour))
      .minute(Number(minute))
      .second(0)
      .millisecond(0)
      .format("YYYY-MM-DDTHH:mm:ss");

    upsertAppointmentAction.execute({
      id: appointment?.id,
      doctorId: values.doctorId,
      patientId: values.patientId,
      date,
      appointmentPriceInCents: Math.round(values.appointmentPrice * 100),
    });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {appointment ? "Editar agendamento" : "Adicionar agendamento"}
        </DialogTitle>
        <DialogDescription>
          {appointment
            ? `Atualize os dados do agendamento de ${appointment.patient.name}.`
            : "Agende uma consulta para um paciente da sua clínica."}
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Data</FormLabel>
                  <DatePicker value={field.value} onChange={field.onChange} />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="time"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Horário</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecione o horário" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {appointmentTimeSlots.map((time) => (
                        <SelectItem key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="doctorId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Médico</FormLabel>
                <Select
                  onValueChange={(value) => {
                    field.onChange(value);
                    handleDoctorChange(value);
                  }}
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Selecione o médico" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {doctors.map((doctor) => (
                      <SelectItem key={doctor.id} value={doctor.id}>
                        {doctor.name} - {doctor.specialty}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="patientId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Paciente</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Selecione o paciente" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {patients.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="appointmentPrice"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Valor da consulta</FormLabel>
                <NumericFormat
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value.floatValue);
                  }}
                  disabled={!isPriceEnabled}
                  decimalScale={2}
                  fixedDecimalScale
                  decimalSeparator=","
                  allowNegative={false}
                  allowLeadingZeros={false}
                  thousandSeparator="."
                  customInput={Input}
                  prefix="R$"
                />
                {!isPriceEnabled && (
                  <FormDescription>
                    Selecione um médico para liberar o valor da consulta.
                  </FormDescription>
                )}
                <FormMessage />
              </FormItem>
            )}
          />
          <DialogFooter>
            <Button type="submit" disabled={upsertAppointmentAction.isPending}>
              {upsertAppointmentAction.isPending
                ? "Salvando..."
                : appointment
                  ? "Salvar"
                  : "Adicionar"}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </>
  );
};

export default UpsertAppointmentForm;
