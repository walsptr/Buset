import { asc, desc, eq } from "drizzle-orm";

import { getDb } from "@/lib/database/db";
import { groupMembers, groups, users } from "@/lib/database/schema/identity";

export async function listGroups() {
  const db = getDb();

  return db.select().from(groups).orderBy(desc(groups.createdAt));
}

export async function getGroupById(id: string) {
  const db = getDb();

  return db.query.groups.findFirst({
    where: eq(groups.id, id),
  });
}

export async function getGroupByName(name: string) {
  const db = getDb();

  return db.query.groups.findFirst({
    where: eq(groups.name, name),
  });
}

export async function createGroup(values: typeof groups.$inferInsert) {
  const db = getDb();
  const [group] = await db.insert(groups).values(values).returning();
  return group;
}

export async function updateGroup(id: string, values: Partial<typeof groups.$inferInsert>) {
  const db = getDb();
  const [group] = await db.update(groups).set(values).where(eq(groups.id, id)).returning();
  return group;
}

export async function deleteGroup(id: string) {
  const db = getDb();
  const [group] = await db.delete(groups).where(eq(groups.id, id)).returning();
  return group;
}

export async function listGroupMembers(groupId: string) {
  const db = getDb();

  return db
    .select({
      id: groupMembers.id,
      groupId: groupMembers.groupId,
      userId: groupMembers.userId,
      createdAt: groupMembers.createdAt,
      email: users.email,
      username: users.username,
      fullName: users.fullName,
      isActive: users.isActive,
    })
    .from(groupMembers)
    .innerJoin(users, eq(groupMembers.userId, users.id))
    .where(eq(groupMembers.groupId, groupId))
    .orderBy(asc(users.email));
}

export async function addGroupMember(values: typeof groupMembers.$inferInsert) {
  const db = getDb();
  const [membership] = await db.insert(groupMembers).values(values).returning();
  return membership;
}

export async function removeGroupMember(id: string) {
  const db = getDb();
  const [membership] = await db.delete(groupMembers).where(eq(groupMembers.id, id)).returning();
  return membership;
}

export async function getGroupMemberById(id: string) {
  const db = getDb();

  return db.query.groupMembers.findFirst({
    where: eq(groupMembers.id, id),
  });
}

export async function getGroupMembership(groupId: string, userId: string) {
  const db = getDb();

  return db.query.groupMembers.findFirst({
    where: (table, { and, eq: equals }) =>
      and(equals(table.groupId, groupId), equals(table.userId, userId)),
  });
}
