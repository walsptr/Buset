import { getDb } from "@/lib/database/db";
import { auditLogs } from "@/lib/database/schema/audit";

export async function writeAuditLog(input: {
  actorId: string;
  actorType?: string;
  action: string;
  resourceType: string;
  resourceId: string;
  metadata?: Record<string, unknown>;
}) {
  const db = getDb();

  await db.insert(auditLogs).values({
    actorType: input.actorType ?? "user",
    actorId: input.actorId,
    action: input.action,
    resourceType: input.resourceType,
    resourceId: input.resourceId,
    metadata: input.metadata,
  });
}
