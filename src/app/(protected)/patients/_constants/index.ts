export const patientSexes = [
  { value: "male", label: "Masculino" },
  { value: "female", label: "Feminino" },
] as const;

export const getPatientSexLabel = (sex: string) => {
  return patientSexes.find((option) => option.value === sex)?.label ?? sex;
};
