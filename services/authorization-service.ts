import type { DashboardUser } from "@/lib/auth/types";
import { AuthorizationError } from "@/lib/permissions/errors";
import { evaluatePermissions } from "@/lib/permissions/evaluator";
import { getBootstrapAdminEmail } from "@/lib/permissions/env";
import type { PermissionCheckInput } from "@/lib/permissions/types";
import { resolveEffectivePoliciesForServiceAccount, resolveEffectivePoliciesForUser } from "@/repositories/permission-repository";
import { S3Error } from "@/lib/s3/errors";
import type { S3Principal } from "@/lib/s3/types";

function isBootstrapDashboardUser(actor: DashboardUser) {
  const bootstrapEmail = getBootstrapAdminEmail();

  return Boolean(bootstrapEmail && actor.email.toLowerCase() === bootstrapEmail);
}

async function canDashboardUserPerform(actor: DashboardUser, input: PermissionCheckInput) {
  if (!actor.isActive) {
    return false;
  }

  const policies = await resolveEffectivePoliciesForUser(actor.id);
  const evaluation = evaluatePermissions(policies, input);

  if (evaluation.allowed) {
    return true;
  }

  return isBootstrapDashboardUser(actor);
}

async function canServiceAccountPerform(actor: S3Principal, input: PermissionCheckInput) {
  if (!actor.isActive) {
    return false;
  }

  const policies = await resolveEffectivePoliciesForServiceAccount(actor.actorId);
  return evaluatePermissions(policies, input).allowed;
}

export async function assertDashboardPermission(
  actor: DashboardUser,
  input: PermissionCheckInput
) {
  const allowed = await canDashboardUserPerform(actor, input);

  if (!allowed) {
    throw new AuthorizationError(input.action, input.resource);
  }
}

export async function assertS3Permission(actor: S3Principal, input: PermissionCheckInput) {
  const allowed = await canServiceAccountPerform(actor, input);

  if (!allowed) {
    throw new S3Error("AccessDenied", "Principal tidak memiliki izin untuk operasi S3 ini.");
  }
}

export async function canPrincipalPerform(
  actor: DashboardUser | S3Principal,
  input: PermissionCheckInput
) {
  if ("authUserId" in actor) {
    return canDashboardUserPerform(actor, input);
  }

  return canServiceAccountPerform(actor, input);
}
