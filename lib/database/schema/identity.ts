import {
  boolean,
  index,
  jsonb,
  pgTable,
  timestamp,
  text,
  unique,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import { createdAtColumn, idColumn, updatedAtColumn, uuidColumn } from "./common";

export const users = pgTable(
  "users",
  {
    id: idColumn(),
    authUserId: text("auth_user_id"),
    authProvider: text("auth_provider").$type<"local" | "supabase">().notNull().default("supabase"),
    passwordHash: text("password_hash"),
    email: text("email").notNull(),
    username: text("username").notNull(),
    fullName: text("full_name"),
    avatarUrl: text("avatar_url"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
  },
  (table) => [
    uniqueIndex("users_auth_user_id_unique").on(table.authUserId),
    uniqueIndex("users_email_unique").on(table.email),
    uniqueIndex("users_username_unique").on(table.username),
  ]
);

export const authSessions = pgTable(
  "auth_sessions",
  {
    id: idColumn(),
    userId: uuidColumn("user_id").references(() => users.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
    sessionTokenHash: text("session_token_hash").notNull(),
    provider: text("provider").$type<"local" | "supabase">().notNull(),
    expiresAt: timestamp("expires_at", {
      withTimezone: true,
      mode: "date",
    }).notNull(),
    lastSeenAt: timestamp("last_seen_at", {
      withTimezone: true,
      mode: "date",
    }).notNull(),
    createdAt: createdAtColumn(),
  },
  (table) => [
    uniqueIndex("auth_sessions_session_token_hash_unique").on(table.sessionTokenHash),
    index("auth_sessions_user_id_idx").on(table.userId),
    index("auth_sessions_expires_at_idx").on(table.expiresAt),
  ]
);

export const groups = pgTable(
  "groups",
  {
    id: idColumn(),
    name: text("name").notNull(),
    description: text("description"),
    createdAt: createdAtColumn(),
  },
  (table) => [uniqueIndex("groups_name_unique").on(table.name)]
);

export const policies = pgTable(
  "policies",
  {
    id: idColumn(),
    name: text("name").notNull(),
    description: text("description"),
    document: jsonb("document").$type<Record<string, unknown>>().notNull(),
    createdAt: createdAtColumn(),
  },
  (table) => [uniqueIndex("policies_name_unique").on(table.name)]
);

export const serviceAccounts = pgTable("service_accounts", {
  id: idColumn(),
  name: text("name").notNull(),
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: createdAtColumn(),
});

export const groupMembers = pgTable(
  "group_members",
  {
    id: idColumn(),
    groupId: uuidColumn("group_id").references(() => groups.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
    userId: uuidColumn("user_id").references(() => users.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
    createdAt: createdAtColumn(),
  },
  (table) => [
    unique("group_members_group_user_unique").on(table.groupId, table.userId),
    index("group_members_group_id_idx").on(table.groupId),
    index("group_members_user_id_idx").on(table.userId),
  ]
);

export const userPolicies = pgTable(
  "user_policies",
  {
    id: idColumn(),
    userId: uuidColumn("user_id").references(() => users.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
    policyId: uuidColumn("policy_id").references(() => policies.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
  },
  (table) => [
    unique("user_policies_user_policy_unique").on(table.userId, table.policyId),
    index("user_policies_user_id_idx").on(table.userId),
    index("user_policies_policy_id_idx").on(table.policyId),
  ]
);

export const groupPolicies = pgTable(
  "group_policies",
  {
    id: idColumn(),
    groupId: uuidColumn("group_id").references(() => groups.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
    policyId: uuidColumn("policy_id").references(() => policies.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
  },
  (table) => [
    unique("group_policies_group_policy_unique").on(table.groupId, table.policyId),
    index("group_policies_group_id_idx").on(table.groupId),
    index("group_policies_policy_id_idx").on(table.policyId),
  ]
);

export const serviceAccountPolicies = pgTable(
  "service_account_policies",
  {
    id: idColumn(),
    serviceAccountId: uuidColumn("service_account_id").references(
      () => serviceAccounts.id,
      {
        onDelete: "cascade",
        onUpdate: "cascade",
      }
    ),
    policyId: uuidColumn("policy_id").references(() => policies.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
  },
  (table) => [
    unique("service_account_policies_service_account_policy_unique").on(
      table.serviceAccountId,
      table.policyId
    ),
    index("service_account_policies_service_account_id_idx").on(table.serviceAccountId),
    index("service_account_policies_policy_id_idx").on(table.policyId),
  ]
);

export const apiKeys = pgTable(
  "api_keys",
  {
    id: idColumn(),
    serviceAccountId: uuidColumn("service_account_id").references(
      () => serviceAccounts.id,
      {
        onDelete: "cascade",
        onUpdate: "cascade",
      }
    ),
    accessKey: text("access_key").notNull(),
    secretKeyHash: text("secret_key_hash").notNull(),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: createdAtColumn(),
  },
  (table) => [
    uniqueIndex("api_keys_access_key_unique").on(table.accessKey),
    index("api_keys_service_account_id_idx").on(table.serviceAccountId),
  ]
);
