import dayjs from "dayjs";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  PageActions,
  PageContainer,
  PageContent,
  PageDescription,
  PageHeader,
  PageHeaderContent,
  PageTitle,
} from "@/components/ui/page-container";
import { db } from "@/db";
import { appointmentsTable, doctorsTable, patientsTable } from "@/db/schema";
import { auth } from "@/lib/auth";

import AddAppointmentButton from "./_components/add-appointment-button";
import AppointmentsList from "./_components/appointments-list";
import type { AppointmentListItem, DoctorOption, PatientOption } from "./_types";

const AppointmentsPage = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user) {
    redirect("/authentication");
  }
  if (!session.user.clinic) {
    redirect("/clinic-form");
  }

  const clinicId = session.user.clinic.id;
  const [appointments, doctors, patients] = await Promise.all([
    db.query.appointmentsTable.findMany({
      where: eq(appointmentsTable.clinicId, clinicId),
      with: {
        patient: true,
        doctor: true,
      },
      orderBy: (appointments, { asc }) => [asc(appointments.date)],
    }),
    db.query.doctorsTable.findMany({
      where: eq(doctorsTable.clinicId, clinicId),
      orderBy: (doctors, { asc }) => [asc(doctors.name)],
    }),
    db.query.patientsTable.findMany({
      where: eq(patientsTable.clinicId, clinicId),
      orderBy: (patients, { asc }) => [asc(patients.name)],
    }),
  ]);

  // Datas são formatadas no servidor (strings) para não depender do fuso do
  // navegador e evitar divergência entre o HTML do servidor e a hidratação.
  const appointmentListItems: AppointmentListItem[] = appointments.map(
    (appointment) => ({
      id: appointment.id,
      date: dayjs(appointment.date).format("YYYY-MM-DDTHH:mm:ss"),
      dateLabel: dayjs(appointment.date).format("DD/MM/YYYY"),
      timeLabel: dayjs(appointment.date).format("HH:mm"),
      appointmentPriceInCents: appointment.appointmentPriceInCents,
      patient: {
        id: appointment.patient.id,
        name: appointment.patient.name,
        email: appointment.patient.email,
      },
      doctor: {
        id: appointment.doctor.id,
        name: appointment.doctor.name,
        specialty: appointment.doctor.specialty,
      },
    }),
  );

  const doctorOptions: DoctorOption[] = doctors.map((doctor) => ({
    id: doctor.id,
    name: doctor.name,
    specialty: doctor.specialty,
    appointmentPriceInCents: doctor.appointmentPriceInCents,
  }));

  const patientOptions: PatientOption[] = patients.map((patient) => ({
    id: patient.id,
    name: patient.name,
    email: patient.email,
  }));

  const canCreateAppointment =
    doctorOptions.length > 0 && patientOptions.length > 0;

  return (
    <PageContainer>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>Agendamentos</PageTitle>
          <PageDescription>
            Gerencie os agendamentos da sua clínica
          </PageDescription>
        </PageHeaderContent>
        <PageActions>
          {canCreateAppointment && (
            <AddAppointmentButton
              doctors={doctorOptions}
              patients={patientOptions}
            />
          )}
        </PageActions>
      </PageHeader>
      <PageContent>
        {!canCreateAppointment && (
          <div className="text-muted-foreground rounded-md border border-dashed p-4 text-sm">
            Para criar um agendamento você precisa de pelo menos um médico e um
            paciente cadastrados.
          </div>
        )}
        <AppointmentsList
          appointments={appointmentListItems}
          doctors={doctorOptions}
          patients={patientOptions}
        />
      </PageContent>
    </PageContainer>
  );
};

export default AppointmentsPage;
