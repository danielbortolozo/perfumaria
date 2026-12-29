"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { db } from "@/db";
import { appointmentsTable, doctorsTable, patientsTable } from "@/db/schema";
import { auth } from "@/lib/auth";
import { actionClient } from "@/lib/next-safe-action";

import { upsertAppointmentSchema } from "./schema";

export const upsertAppointment = actionClient
  .inputSchema(upsertAppointmentSchema)
  .action(async ({ parsedInput }) => {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    if (!session?.user) {
      throw new Error("Unauthorized");
    }
    if (!session?.user.clinic?.id) {
      throw new Error("Clinic not found");
    }

    const clinicId = session.user.clinic.id;
    const { id, ...appointment } = parsedInput;

    // Médico e paciente precisam ser da mesma clínica do agendamento.
    const [doctor, patient] = await Promise.all([
      db.query.doctorsTable.findFirst({
        where: and(
          eq(doctorsTable.id, appointment.doctorId),
          eq(doctorsTable.clinicId, clinicId),
        ),
      }),
      db.query.patientsTable.findFirst({
        where: and(
          eq(patientsTable.id, appointment.patientId),
          eq(patientsTable.clinicId, clinicId),
        ),
      }),
    ]);
    if (!doctor) {
      throw new Error("Médico não encontrado");
    }
    if (!patient) {
      throw new Error("Paciente não encontrado");
    }

    if (id) {
      const existingAppointment = await db.query.appointmentsTable.findFirst({
        where: and(
          eq(appointmentsTable.id, id),
          eq(appointmentsTable.clinicId, clinicId),
        ),
      });
      if (!existingAppointment) {
        throw new Error("Agendamento não encontrado");
      }
    }

    const values = {
      ...appointment,
      clinicId,
      date: new Date(appointment.date),
    };

    await db
      .insert(appointmentsTable)
      .values({
        ...values,
        id,
      })
      .onConflictDoUpdate({
        target: [appointmentsTable.id],
        set: values,
      });
    revalidatePath("/appointments");
  });
