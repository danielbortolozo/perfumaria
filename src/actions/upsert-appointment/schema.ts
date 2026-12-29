import { z } from "zod";

export const upsertAppointmentSchema = z.object({
  id: z.string().uuid().optional(),
  doctorId: z
    .string({ message: "Médico é obrigatório." })
    .uuid({ message: "Médico é obrigatório." }),
  patientId: z
    .string({ message: "Paciente é obrigatório." })
    .uuid({ message: "Paciente é obrigatório." }),
  // Data e hora no formato "YYYY-MM-DDTHH:mm:ss" (sem timezone), para manter o
  // horário escolhido na agenda independente do fuso do servidor.
  date: z
    .string({ message: "Data é obrigatória." })
    .refine((value) => value.length > 0, {
      message: "Data é obrigatória.",
    })
    .refine((value) => value.length === 0 || !Number.isNaN(new Date(value).getTime()), {
      message: "Data inválida.",
    }),
  appointmentPriceInCents: z
    .number({ message: "Valor da consulta é obrigatório." })
    .min(1, {
      message: "Valor da consulta é obrigatório.",
    }),
});

export type UpsertAppointmentSchema = z.infer<typeof upsertAppointmentSchema>;
