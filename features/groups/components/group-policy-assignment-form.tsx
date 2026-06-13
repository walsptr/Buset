import { assignGroupPolicyAction, unassignGroupPolicyAction } from "@/app/(dashboard)/settings/groups/actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type GroupOption = {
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

export function GroupPolicyAssignmentForm({
  group,
  policies,
  assignments,
}: Readonly<{
  group?: GroupOption;
  policies: PolicyOption[];
  assignments: PolicyAssignment[];
}>) {
  const availablePolicies = policies.filter(
    (policy) => !assignments.some((assignment) => assignment.policyId === policy.id)
  );

  return (
    <div className="space-y-4">
      <form action={assignGroupPolicyAction} className="space-y-4">
        <input type="hidden" name="groupId" value={group?.id ?? ""} />
        <div className="space-y-2">
          <Label htmlFor="policyId">Policy</Label>
          <select
            id="policyId"
            name="policyId"
            required
            disabled={!group || availablePolicies.length === 0}
            className="flex h-9 w-full rounded-4xl border border-input bg-input/30 px-3 py-2 text-sm"
          >
            <option value="">
              {!group
                ? "Pilih group terlebih dahulu"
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
        <Button type="submit" disabled={!group || availablePolicies.length === 0}>
          Pasang policy
        </Button>
      </form>

      <div className="space-y-3">
        <p className="text-sm font-medium">Assigned policies</p>
        {assignments.length === 0 ? (
          <p className="text-sm text-muted-foreground">Belum ada policy pada group ini.</p>
        ) : (
          assignments.map((assignment) => (
            <div
              key={assignment.id}
              className="flex items-center justify-between gap-3 rounded-xl border px-3 py-3"
            >
              <span className="text-sm font-medium">{assignment.policyName}</span>
              <form action={unassignGroupPolicyAction}>
                <input type="hidden" name="assignmentId" value={assignment.id} />
                <input type="hidden" name="groupId" value={group?.id ?? ""} />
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
