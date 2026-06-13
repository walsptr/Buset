import { and, desc, gte, inArray } from "drizzle-orm";

import { getDb } from "@/lib/database/db";
import { auditLogs } from "@/lib/database/schema/audit";
import { sumEncryptedObjectSize } from "@/repositories/object-repository";

type StorageActivityTimelineRow = {
  label: string;
  usageBytes: bigint;
  uploads: number;
};

const BIGINT_ZERO = BigInt(0);

const STORAGE_ACTIVITY_ACTIONS = [
  "object.upload",
  "s3.object.put",
  "object.delete",
  "s3.object.delete",
  "object.overwrite-delete",
] as const;

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function getDayKey(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseMetadataBigInt(metadata: Record<string, unknown> | null | undefined, key: string) {
  const rawValue = metadata?.[key];

  if (typeof rawValue === "string" && /^-?\d+$/.test(rawValue)) {
    return BigInt(rawValue);
  }

  if (typeof rawValue === "number" && Number.isFinite(rawValue)) {
    return BigInt(Math.trunc(rawValue));
  }

  return null;
}

function isUploadAction(action: string) {
  return action === "object.upload" || action === "s3.object.put";
}

function isDeleteAction(action: string) {
  return (
    action === "object.delete" ||
    action === "s3.object.delete" ||
    action === "object.overwrite-delete"
  );
}

export async function listAuditLogs(limit = 50) {
  const db = getDb();

  return db
    .select({
      id: auditLogs.id,
      actorType: auditLogs.actorType,
      actorId: auditLogs.actorId,
      action: auditLogs.action,
      resourceType: auditLogs.resourceType,
      resourceId: auditLogs.resourceId,
      metadata: auditLogs.metadata,
      createdAt: auditLogs.createdAt,
    })
    .from(auditLogs)
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit);
}

export async function getStorageActivityTimeline(days = 7): Promise<StorageActivityTimelineRow[]> {
  const db = getDb();
  const now = new Date();
  const today = startOfDay(now);
  const timelineDays = Array.from({ length: days }, (_, index) => addDays(today, index - (days - 1)));
  const timelineMap = new Map(
    timelineDays.map((date) => [
      getDayKey(date),
      {
        date,
        uploads: 0,
        netDeltaBytes: BIGINT_ZERO,
      },
    ])
  );

  const [currentUsage, events] = await Promise.all([
    sumEncryptedObjectSize(),
    db
      .select({
        action: auditLogs.action,
        metadata: auditLogs.metadata,
        createdAt: auditLogs.createdAt,
      })
      .from(auditLogs)
      .where(
        and(
          inArray(auditLogs.action, [...STORAGE_ACTIVITY_ACTIONS]),
          gte(auditLogs.createdAt, timelineDays[0] ?? today)
        )
      )
      .orderBy(desc(auditLogs.createdAt)),
  ]);

  for (const event of events) {
    const day = timelineMap.get(getDayKey(event.createdAt));

    if (!day) {
      continue;
    }

    if (isUploadAction(event.action)) {
      day.uploads += 1;
      day.netDeltaBytes +=
        parseMetadataBigInt(event.metadata, "encryptedSize") ?? BIGINT_ZERO;
      continue;
    }

    if (isDeleteAction(event.action)) {
      day.netDeltaBytes -=
        parseMetadataBigInt(event.metadata, "encryptedSize") ?? BIGINT_ZERO;
    }
  }

  const rows = timelineDays.map((date) => {
    const key = getDayKey(date);
    const day = timelineMap.get(key);

    return {
      date,
      label: new Intl.DateTimeFormat("id-ID", {
        weekday: "short",
      }).format(date),
      uploads: day?.uploads ?? 0,
      netDeltaBytes: day?.netDeltaBytes ?? BIGINT_ZERO,
      usageBytes: BIGINT_ZERO,
    };
  });

  let rollingUsage = currentUsage;

  for (let index = rows.length - 1; index >= 0; index -= 1) {
    rows[index]!.usageBytes = rollingUsage;
    rollingUsage -= rows[index]!.netDeltaBytes;
  }

  return rows.map(({ label, uploads, usageBytes }) => ({
    label,
    uploads,
    usageBytes: usageBytes < BIGINT_ZERO ? BIGINT_ZERO : usageBytes,
  }));
}
