import { timestamp, uuid } from "drizzle-orm/pg-core";

import { createId } from "../ids";

export const idColumn = (name = "id") =>
  uuid(name).primaryKey().$defaultFn(() => createId());

export const uuidColumn = (name: string) => uuid(name).notNull();

export const createdAtColumn = (name = "created_at") =>
  timestamp(name, {
    withTimezone: true,
    mode: "date",
  })
    .defaultNow()
    .notNull();

export const updatedAtColumn = (name = "updated_at") =>
  timestamp(name, {
    withTimezone: true,
    mode: "date",
  })
    .defaultNow()
    .notNull();
