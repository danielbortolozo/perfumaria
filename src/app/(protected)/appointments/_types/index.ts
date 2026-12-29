export interface DoctorOption {
  id: string;
  name: string;
  specialty: string;
  appointmentPriceInCents: number;
}

export interface PatientOption {
  id: string;
  name: string;
  email: string;
}

export interface AppointmentListItem {
  id: string;
  // "YYYY-MM-DDTHH:mm:ss" — horário de parede, sem timezone, usado no DatePicker
  date: string;
  dateLabel: string;
  timeLabel: string;
  appointmentPriceInCents: number;
  patient: PatientOption;
  doctor: Omit<DoctorOption, "appointmentPriceInCents">;
}
