import { z } from "zod";

import type {
  NormalizedPolicyDocument,
  PermissionCheckInput,
  PermissionEvaluationResult,
  PermissionStatement,
} from "@/lib/permissions/types";

const statementSchema = z.object({
  effect: z.enum(["allow", "deny"]),
  actions: z.array(z.string().min(1)).min(1),
  resources: z.array(z.string().min(1)).min(1),
});

const documentSchema = z.union([
  statementSchema.transform((statement) => ({
    statements: [statement],
  })),
  z.object({
    statements: z.array(statementSchema).min(1),
  }),
]);

function escapeRegex(value: string) {
  return value.replace(/[|\\{}()[\]^$+?.]/g, "\\$&");
}

function matchPattern(pattern: string, value: string) {
  if (pattern === "*") {
    return true;
  }

  const regex = new RegExp(
    `^${escapeRegex(pattern).replaceAll("\\*", ".*")}$`,
    "u"
  );

  return regex.test(value);
}

function statementMatches(statement: PermissionStatement, input: PermissionCheckInput) {
  const actionMatches = statement.actions.some((action) => matchPattern(action, input.action));
  const resourceMatches = statement.resources.some((resource) =>
    matchPattern(resource, input.resource)
  );

  return actionMatches && resourceMatches;
}

export function normalizePolicyDocument(document: unknown): NormalizedPolicyDocument {
  return documentSchema.parse(document);
}

export function evaluatePermissions(
  documents: unknown[],
  input: PermissionCheckInput
): PermissionEvaluationResult {
  let matchedAllow: PermissionStatement | undefined;

  for (const document of documents) {
    const normalized = normalizePolicyDocument(document);

    for (const statement of normalized.statements) {
      if (!statementMatches(statement, input)) {
        continue;
      }

      if (statement.effect === "deny") {
        return {
          allowed: false,
          matchedEffect: "deny",
          matchedStatement: statement,
        };
      }

      matchedAllow = statement;
    }
  }

  if (matchedAllow) {
    return {
      allowed: true,
      matchedEffect: "allow",
      matchedStatement: matchedAllow,
    };
  }

  return {
    allowed: false,
  };
}
