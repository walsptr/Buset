import { index, jsonb, pgTable, text, uuid } from "drizzle-orm/pg-core";

import { createdAtColumn, idColumn } from "./common";

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: idColumn(),
    actorType: text("actor_type").notNull(),
    actorId: uuid("actor_id"),
    action: text("action").notNull(),
    resourceType: text("resource_type").notNull(),
    resourceId: text("resource_id").notNull(),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: createdAtColumn(),
  },
  (table) => [
    index("audit_logs_created_at_idx").on(table.createdAt),
    index("audit_logs_actor_id_idx").on(table.actorId),
  ]
);
