import { normalizePolicyDocument } from "@/lib/permissions/evaluator";
import {
  ADMINISTRATOR_POLICY_NAME,
  DEFAULT_POLICY_TEMPLATES,
} from "@/lib/permissions/templates";
import { assignPolicyToUser, getUserPolicyAssignment } from "@/repositories/permission-repository";
import { createPolicy, getPolicyByName } from "@/repositories/policy-repository";
import { writeAuditLog } from "@/services/audit-log-service";

type BootstrapAdminUser = {
  id: string;
  email: string;
};

export async function ensureBootstrapIamForUser(user: BootstrapAdminUser) {
  const policiesByName = new Map<string, Awaited<ReturnType<typeof getPolicyByName>>>();

  for (const template of DEFAULT_POLICY_TEMPLATES) {
    let policy = await getPolicyByName(template.name);

    if (!policy) {
      policy = await createPolicy({
        name: template.name,
        description: template.description,
        document: normalizePolicyDocument(template.document),
      });

      await writeAuditLog({
        actorId: user.id,
        actorType: "system",
        action: "policy.seed",
        resourceType: "policy",
        resourceId: policy.id,
        metadata: {
          name: policy.name,
        },
      });
    }

    policiesByName.set(template.name, policy);
  }

  const administratorPolicy = policiesByName.get(ADMINISTRATOR_POLICY_NAME);

  if (!administratorPolicy) {
    throw new Error("Policy Administrator tidak berhasil disiapkan saat bootstrap.");
  }

  const existingAssignment = await getUserPolicyAssignment(user.id, administratorPolicy.id);

  if (existingAssignment) {
    return;
  }

  const assignment = await assignPolicyToUser({
    userId: user.id,
    policyId: administratorPolicy.id,
  });

  await writeAuditLog({
    actorId: user.id,
    actorType: "system",
    action: "user.policy.seed",
    resourceType: "user",
    resourceId: user.id,
    metadata: {
      email: user.email,
      assignmentId: assignment.id,
      policyId: administratorPolicy.id,
      policyName: administratorPolicy.name,
    },
  });
}
