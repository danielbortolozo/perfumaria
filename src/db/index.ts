import "dotenv/config";

import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema";

// O banco é remoto (Neon) e hiberna após alguns minutos sem atividade. Os
// tempos abaixo evitam os dois erros clássicos desse cenário:
// - "read ECONNRESET": conexão ociosa que o banco já derrubou e que o pool
//   ainda tentava reutilizar (por isso o idleTimeoutMillis explícito);
// - "Connection terminated due to connection timeout": cold start do banco
//   demorando mais que o limite de conexão (por isso 60s, não 15s).
const connectionString =
  process.env.DATABASE_URL || process.env.DATABASE_URL_UNPOOLED;

if (!connectionString) {
  console.warn(
    "[db] ATENÇÃO: Nenhuma variável DATABASE_URL encontrada. Verifique as configurações de ambiente na Vercel."
  );
}

const poolConfig = {
  connectionString,
  idleTimeoutMillis: 4 * 60_000,
  connectionTimeoutMillis: 60_000,
  max: 10,
  keepAlive: true,
  ssl:
    connectionString?.includes("sslmode=") ||
    connectionString?.includes("neon.tech")
      ? { rejectUnauthorized: false }
      : undefined,
};

// Em desenvolvimento e em lambdas reaproveitar o pool no globalThis evita criar novas conexões
const globalForDb = globalThis as unknown as { dbPool?: Pool };

const pool = globalForDb.dbPool ?? new Pool(poolConfig);

// Sem este handler, um erro numa conexão ociosa vira um "unhandled error event"
// no processo; com ele, o pg descarta o cliente morto e a próxima query abre
// uma conexão nova automaticamente.
pool.on("error", (error) => {
  console.error("[db] erro em conexão ociosa do pool:", error.message);
});

globalForDb.dbPool = pool;

export const db = drizzle(pool, {
  schema,
});
