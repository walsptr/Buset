import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { getDatabaseEnv } from "./env";
import * as schema from "./schema";

function createDatabase() {
  return drizzle(getSqlClient(), { schema });
}

const globalForDatabase = globalThis as typeof globalThis & {
  busetSql?: ReturnType<typeof postgres>;
  busetDb?: ReturnType<typeof createDatabase>;
};

export function getSqlClient() {
  if (globalForDatabase.busetSql) {
    return globalForDatabase.busetSql;
  }

  const databaseEnv = getDatabaseEnv();
  const client = postgres(databaseEnv.DATABASE_URL, {
    prepare: false,
  });

  if (process.env.NODE_ENV !== "production") {
    globalForDatabase.busetSql = client;
  }

  return client;
}

export function getDb() {
  if (globalForDatabase.busetDb) {
    return globalForDatabase.busetDb;
  }

  const database = createDatabase();

  if (process.env.NODE_ENV !== "production") {
    globalForDatabase.busetDb = database;
  }

  return database;
}
