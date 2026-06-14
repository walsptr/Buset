import { assignGroupPolicyAction, unassignGroupPolicyAction } from "@/app/(dashboard)/settings/groups/actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
  const policyItems = availablePolicies.map((policy) => ({
    value: policy.id,
    label: policy.name,
  }));

  return (
    <div className="space-y-4">
      <form action={assignGroupPolicyAction} className="space-y-4">
        <input type="hidden" name="groupId" value={group?.id ?? ""} />
        <div className="space-y-2">
          <Label htmlFor="policyId">Policy</Label>
          <Select
            name="policyId"
            required
            disabled={!group || availablePolicies.length === 0}
            items={policyItems}
          >
            <SelectTrigger id="policyId">
              <SelectValue
                placeholder={
                  !group
                    ? "Pilih group terlebih dahulu"
                    : availablePolicies.length === 0
                      ? "Semua policy sudah terpasang"
                      : "Pilih policy"
                }
              />
            </SelectTrigger>
            <SelectContent>
              {availablePolicies.map((policy) => (
                <SelectItem key={policy.id} value={policy.id}>
                  {policy.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
