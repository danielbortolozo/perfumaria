import { relations } from "drizzle-orm";
import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  text,
  time,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
});

export const usersTableRelations = relations(usersTable, ({ many }) => ({
  usersToClinics: many(usersToClinicsTable),
}));

export const sessionsTable = pgTable("sessions", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
});

export const accountsTable = pgTable("accounts", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
});

export const verificationsTable = pgTable("verifications", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at"),
  updatedAt: timestamp("updated_at"),
});

export const clinicsTable = pgTable("clinics", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const usersToClinicsTable = pgTable("users_to_clinics", {
  userId: text("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  clinicId: uuid("clinic_id")
    .notNull()
    .references(() => clinicsTable.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const usersToClinicsTableRelations = relations(
  usersToClinicsTable,
  ({ one }) => ({
    user: one(usersTable, {
      fields: [usersToClinicsTable.userId],
      references: [usersTable.id],
    }),
    clinic: one(clinicsTable, {
      fields: [usersToClinicsTable.clinicId],
      references: [clinicsTable.id],
    }),
  }),
);

export const clinicsTableRelations = relations(clinicsTable, ({ many }) => ({
  doctors: many(vendedoresTable),
  vendedores: many(vendedoresTable),
  patients: many(clientesTable),
  clientes: many(clientesTable),
  produtos: many(produtosTable),
  vendas: many(vendasTable),
  appointments: many(appointmentsTable),
  usersToClinics: many(usersToClinicsTable),
}));

export const vendedoresTable = pgTable("vendedores", {
  id: uuid("id").defaultRandom().primaryKey(),
  clinicId: uuid("clinic_id")
    .notNull()
    .references(() => clinicsTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  email: text("email"),
  phoneNumber: text("phone_number"),
  avatarImageUrl: text("avatar_image_url"),
  comissaoPercentual: integer("comissao_percentual").default(0),
  // Campos de compatibilidade com a estrutura anterior
  availableFromWeekDay: integer("available_from_week_day").notNull().default(1),
  availableToWeekDay: integer("available_to_week_day").notNull().default(5),
  availableFromTime: time("available_from_time").notNull().default("08:00:00"),
  availableToTime: time("available_to_time").notNull().default("18:00:00"),
  specialty: text("specialty").notNull().default("Vendas"),
  appointmentPriceInCents: integer("appointment_price_in_cents").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// Alias para compatibilidade com o código existente
export const doctorsTable = vendedoresTable;

export const vendedoresTableRelations = relations(
  vendedoresTable,
  ({ many, one }) => ({
    clinic: one(clinicsTable, {
      fields: [vendedoresTable.clinicId],
      references: [clinicsTable.id],
    }),
    vendas: many(vendasTable),
    appointments: many(appointmentsTable),
  }),
);

export const doctorsTableRelations = vendedoresTableRelations;

export const patientSexEnum = pgEnum("patient_sex", ["male", "female"]);
export const clienteSexEnum = patientSexEnum;

export const clientesTable = pgTable("clientes", {
  id: uuid("id").defaultRandom().primaryKey(),
  clinicId: uuid("clinic_id")
    .notNull()
    .references(() => clinicsTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phoneNumber: text("phone_number").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  sex: patientSexEnum("sex").notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// Alias para compatibilidade com o código existente
export const patientsTable = clientesTable;

export const clientesTableRelations = relations(
  clientesTable,
  ({ one, many }) => ({
    clinic: one(clinicsTable, {
      fields: [clientesTable.clinicId],
      references: [clinicsTable.id],
    }),
    vendas: many(vendasTable),
    appointments: many(appointmentsTable),
  }),
);

export const patientsTableRelations = clientesTableRelations;

export const produtosTable = pgTable("produtos", {
  id: uuid("id").defaultRandom().primaryKey(),
  clinicId: uuid("clinic_id")
    .notNull()
    .references(() => clinicsTable.id, { onDelete: "cascade" }),
  descricao: text("descricao").notNull(),
  valorDoProduto: integer("valor_do_produto").notNull(), // Valor em centavos (ex: R$ 10,00 = 1000)
  estoque: integer("estoque").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const produtosTableRelations = relations(produtosTable, ({ one, many }) => ({
  clinic: one(clinicsTable, {
    fields: [produtosTable.clinicId],
    references: [clinicsTable.id],
  }),
  itensVenda: many(itensVendaTable),
  imagens: many(produtoImagemTable),
}));

export const produtoImagemTable = pgTable("produto_imagem", {
  id: uuid("id").defaultRandom().primaryKey(),
  produtoId: uuid("produto_id")
    .notNull()
    .references(() => produtosTable.id, { onDelete: "cascade" }),
  imagem: text("imagem").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const produtoImagemTableRelations = relations(produtoImagemTable, ({ one }) => ({
  produto: one(produtosTable, {
    fields: [produtoImagemTable.produtoId],
    references: [produtosTable.id],
  }),
}));

export const vendasStatusEnum = pgEnum("venda_status", ["pendente", "paga", "cancelada"]);

export const vendasTable = pgTable("vendas", {
  id: uuid("id").defaultRandom().primaryKey(),
  clinicId: uuid("clinic_id")
    .notNull()
    .references(() => clinicsTable.id, { onDelete: "cascade" }),
  clienteId: uuid("cliente_id")
    .notNull()
    .references(() => clientesTable.id, { onDelete: "cascade" }),
  vendedorId: uuid("vendedor_id")
    .notNull()
    .references(() => vendedoresTable.id, { onDelete: "cascade" }),
  data: timestamp("data").defaultNow().notNull(),
  status: vendasStatusEnum("status").default("paga").notNull(),
  valorTotal: integer("valor_total").notNull(), // Valor total da venda em centavos
  metodoPagamento: text("metodo_pagamento"),
  observacoes: text("observacoes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const vendasTableRelations = relations(vendasTable, ({ one, many }) => ({
  clinic: one(clinicsTable, {
    fields: [vendasTable.clinicId],
    references: [clinicsTable.id],
  }),
  cliente: one(clientesTable, {
    fields: [vendasTable.clienteId],
    references: [clientesTable.id],
  }),
  vendedor: one(vendedoresTable, {
    fields: [vendasTable.vendedorId],
    references: [vendedoresTable.id],
  }),
  itens: many(itensVendaTable),
}));

export const itensVendaTable = pgTable("itens_venda", {
  id: uuid("id").defaultRandom().primaryKey(),
  vendaId: uuid("venda_id")
    .notNull()
    .references(() => vendasTable.id, { onDelete: "cascade" }),
  produtoId: uuid("produto_id")
    .notNull()
    .references(() => produtosTable.id, { onDelete: "restrict" }),
  quantidade: integer("quantidade").notNull().default(1),
  valorUnitario: integer("valor_unitario").notNull(), // Preço unitário no momento da venda (em centavos)
  valorTotal: integer("valor_total").notNull(), // quantidade * valorUnitario (em centavos)
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const itensVendaTableRelations = relations(itensVendaTable, ({ one }) => ({
  venda: one(vendasTable, {
    fields: [itensVendaTable.vendaId],
    references: [vendasTable.id],
  }),
  produto: one(produtosTable, {
    fields: [itensVendaTable.produtoId],
    references: [produtosTable.id],
  }),
}));

export const appointmentsTable = pgTable("appointments", {
  id: uuid("id").defaultRandom().primaryKey(),
  date: timestamp("date").notNull(),
  clinicId: uuid("clinic_id")
    .notNull()
    .references(() => clinicsTable.id, { onDelete: "cascade" }),
  patientId: uuid("patient_id")
    .notNull()
    .references(() => clientesTable.id, { onDelete: "cascade" }),
  doctorId: uuid("doctor_id")
    .notNull()
    .references(() => vendedoresTable.id, { onDelete: "cascade" }),
  appointmentPriceInCents: integer("appointment_price_in_cents").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const appointmentsTableRelations = relations(
  appointmentsTable,
  ({ one }) => ({
    clinic: one(clinicsTable, {
      fields: [appointmentsTable.clinicId],
      references: [clinicsTable.id],
    }),
    patient: one(clientesTable, {
      fields: [appointmentsTable.patientId],
      references: [clientesTable.id],
    }),
    doctor: one(vendedoresTable, {
      fields: [appointmentsTable.doctorId],
      references: [vendedoresTable.id],
    }),
  }),
);