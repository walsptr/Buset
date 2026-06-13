import { asc, eq } from "drizzle-orm";

import { getDb } from "@/lib/database/db";
import {
  groupMembers,
  groupPolicies,
  policies,
  serviceAccountPolicies,
  userPolicies,
} from "@/lib/database/schema/identity";

export async function listUserPolicyAssignments(userId: string) {
  const db = getDb();

  return db
    .select({
      id: userPolicies.id,
      userId: userPolicies.userId,
      policyId: userPolicies.policyId,
      policyName: policies.name,
      document: policies.document,
    })
    .from(userPolicies)
    .innerJoin(policies, eq(userPolicies.policyId, policies.id))
    .where(eq(userPolicies.userId, userId))
    .orderBy(asc(policies.name));
}

export async function getUserPolicyAssignment(userId: string, policyId: string) {
  const db = getDb();

  return db.query.userPolicies.findFirst({
    where: (table, { and, eq: equals }) =>
      and(equals(table.userId, userId), equals(table.policyId, policyId)),
  });
}

export async function assignPolicyToUser(values: typeof userPolicies.$inferInsert) {
  const db = getDb();
  const [assignment] = await db.insert(userPolicies).values(values).returning();
  return assignment;
}

export async function unassignPolicyFromUser(id: string) {
  const db = getDb();
  const [assignment] = await db.delete(userPolicies).where(eq(userPolicies.id, id)).returning();
  return assignment;
}

export async function listGroupPolicyAssignments(groupId: string) {
  const db = getDb();

  return db
    .select({
      id: groupPolicies.id,
      groupId: groupPolicies.groupId,
      policyId: groupPolicies.policyId,
      policyName: policies.name,
      document: policies.document,
    })
    .from(groupPolicies)
    .innerJoin(policies, eq(groupPolicies.policyId, policies.id))
    .where(eq(groupPolicies.groupId, groupId))
    .orderBy(asc(policies.name));
}

export async function getGroupPolicyAssignment(groupId: string, policyId: string) {
  const db = getDb();

  return db.query.groupPolicies.findFirst({
    where: (table, { and, eq: equals }) =>
      and(equals(table.groupId, groupId), equals(table.policyId, policyId)),
  });
}

export async function assignPolicyToGroup(values: typeof groupPolicies.$inferInsert) {
  const db = getDb();
  const [assignment] = await db.insert(groupPolicies).values(values).returning();
  return assignment;
}

export async function unassignPolicyFromGroup(id: string) {
  const db = getDb();
  const [assignment] = await db.delete(groupPolicies).where(eq(groupPolicies.id, id)).returning();
  return assignment;
}

export async function listServiceAccountPolicyAssignments(serviceAccountId: string) {
  const db = getDb();

  return db
    .select({
      id: serviceAccountPolicies.id,
      serviceAccountId: serviceAccountPolicies.serviceAccountId,
      policyId: serviceAccountPolicies.policyId,
      policyName: policies.name,
      document: policies.document,
    })
    .from(serviceAccountPolicies)
    .innerJoin(policies, eq(serviceAccountPolicies.policyId, policies.id))
    .where(eq(serviceAccountPolicies.serviceAccountId, serviceAccountId))
    .orderBy(asc(policies.name));
}

export async function getServiceAccountPolicyAssignment(
  serviceAccountId: string,
  policyId: string
) {
  const db = getDb();

  return db.query.serviceAccountPolicies.findFirst({
    where: (table, { and, eq: equals }) =>
      and(
        equals(table.serviceAccountId, serviceAccountId),
        equals(table.policyId, policyId)
      ),
  });
}

export async function assignPolicyToServiceAccount(
  values: typeof serviceAccountPolicies.$inferInsert
) {
  const db = getDb();
  const [assignment] = await db.insert(serviceAccountPolicies).values(values).returning();
  return assignment;
}

export async function unassignPolicyFromServiceAccount(id: string) {
  const db = getDb();
  const [assignment] = await db
    .delete(serviceAccountPolicies)
    .where(eq(serviceAccountPolicies.id, id))
    .returning();
  return assignment;
}

export async function resolveEffectivePoliciesForUser(userId: string) {
  const db = getDb();
  const [directPolicies, groupDerivedPolicies] = await Promise.all([
    listUserPolicyAssignments(userId),
    db
      .select({
        sourceGroupId: groupMembers.groupId,
        policyId: groupPolicies.policyId,
        policyName: policies.name,
        document: policies.document,
      })
      .from(groupMembers)
      .innerJoin(groupPolicies, eq(groupMembers.groupId, groupPolicies.groupId))
      .innerJoin(policies, eq(groupPolicies.policyId, policies.id))
      .where(eq(groupMembers.userId, userId))
      .orderBy(asc(policies.name)),
  ]);

  const uniqueDocuments = new Map<string, Record<string, unknown>>();

  for (const policy of directPolicies) {
    uniqueDocuments.set(policy.policyId, policy.document);
  }

  for (const policy of groupDerivedPolicies) {
    uniqueDocuments.set(policy.policyId, policy.document);
  }

  return Array.from(uniqueDocuments.values());
}

export async function resolveEffectivePoliciesForServiceAccount(serviceAccountId: string) {
  const assignments = await listServiceAccountPolicyAssignments(serviceAccountId);
  return assignments.map((assignment) => assignment.document);
}
