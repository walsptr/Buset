import {
  assignServiceAccountPolicyAction,
  unassignServiceAccountPolicyAction,
} from "@/app/(dashboard)/settings/service-accounts/actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type ServiceAccountOption = {
  id: string;
  name: string;
};

type PolicyOption = {
  id: string;
  name: string;
};

type PolicyAssignment = {
  id: string;
  policyId: string;
  policyName: string;
};

export function ServiceAccountPolicyAssignmentForm({
  serviceAccount,
  policies,
  assignments,
}: Readonly<{
  serviceAccount?: ServiceAccountOption;
  policies: PolicyOption[];
  assignments: PolicyAssignment[];
}>) {
  const availablePolicies = policies.filter(
    (policy) => !assignments.some((assignment) => assignment.policyId === policy.id)
  );

  return (
    <div className="space-y-4">
      <form action={assignServiceAccountPolicyAction} className="space-y-4">
        <input type="hidden" name="serviceAccountId" value={serviceAccount?.id ?? ""} />
        <div className="space-y-2">
          <Label htmlFor="policyId">Policy</Label>
          <select
            id="policyId"
            name="policyId"
            required
            disabled={!serviceAccount || availablePolicies.length === 0}
            className="flex h-9 w-full rounded-4xl border border-input bg-input/30 px-3 py-2 text-sm"
          >
            <option value="">
              {!serviceAccount
                ? "Pilih service account terlebih dahulu"
                : availablePolicies.length === 0
                  ? "Semua policy sudah terpasang"
                  : "Pilih policy"}
            </option>
            {availablePolicies.map((policy) => (
              <option key={policy.id} value={policy.id}>
                {policy.name}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit" disabled={!serviceAccount || availablePolicies.length === 0}>
          Pasang policy
        </Button>
      </form>

      <div className="space-y-3">
        <p className="text-sm font-medium">Assigned policies</p>
        {assignments.length === 0 ? (
          <p className="text-sm text-muted-foreground">Belum ada policy pada service account ini.</p>
        ) : (
          assignments.map((assignment) => (
            <div
              key={assignment.id}
              className="flex items-center justify-between gap-3 rounded-xl border px-3 py-3"
            >
              <span className="text-sm font-medium">{assignment.policyName}</span>
              <form action={unassignServiceAccountPolicyAction}>
                <input type="hidden" name="assignmentId" value={assignment.id} />
                <input type="hidden" name="serviceAccountId" value={serviceAccount?.id ?? ""} />
                <Button type="submit" variant="outline">
                  Lepas
                </Button>
              </form>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
