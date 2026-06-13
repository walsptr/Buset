import "dotenv/config";

import { defineConfig } from "drizzle-kit";

import { getDatabaseEnv } from "./lib/database/env";

const databaseEnv = getDatabaseEnv();

export default defineConfig({
  dialect: "postgresql",
  out: "./drizzle",
  schema: "./lib/database/schema/index.ts",
  dbCredentials: {
    url: databaseEnv.DATABASE_URL,
  },
});
