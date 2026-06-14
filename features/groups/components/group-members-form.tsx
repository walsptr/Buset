import { addGroupMemberAction, removeGroupMemberAction } from "@/app/(dashboard)/settings/groups/actions";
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

type UserOption = {
  id: string;
  email: string;
  username: string;
};

type GroupMember = {
  id: string;
  userId: string;
  email: string;
  username: string;
  fullName: string | null;
  isActive: boolean;
};

export function GroupMembersForm({
  group,
  users,
  members,
}: Readonly<{
  group?: GroupOption;
  users: UserOption[];
  members: GroupMember[];
}>) {
  const availableUsers = users.filter((user) => !members.some((member) => member.userId === user.id));

  return (
    <div className="space-y-4">
      <form action={addGroupMemberAction} className="space-y-4">
        <input type="hidden" name="groupId" value={group?.id ?? ""} />
        <div className="space-y-2">
          <Label htmlFor="userId">User</Label>
          <Select
            name="userId"
            required
            disabled={!group || availableUsers.length === 0}
          >
            <SelectTrigger id="userId">
              <SelectValue
                placeholder={
                  !group
                    ? "Pilih group terlebih dahulu"
                    : availableUsers.length === 0
                      ? "Semua user sudah menjadi member"
                      : "Pilih user"
                }
              />
            </SelectTrigger>
            <SelectContent>
              {availableUsers.map((user) => (
                <SelectItem key={user.id} value={user.id}>
                  {user.email} ({user.username})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" disabled={!group || availableUsers.length === 0}>
          Tambah member
        </Button>
      </form>

      <div className="space-y-3">
        <p className="text-sm font-medium">Member aktif</p>
        {members.length === 0 ? (
          <p className="text-sm text-muted-foreground">Belum ada member pada group ini.</p>
        ) : (
          members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between gap-3 rounded-xl border px-3 py-3"
            >
              <div className="flex flex-col">
                <span className="text-sm font-medium">{member.fullName ?? member.username}</span>
                <span className="text-xs text-muted-foreground">{member.email}</span>
              </div>
              <form action={removeGroupMemberAction}>
                <input type="hidden" name="membershipId" value={member.id} />
                <input type="hidden" name="groupId" value={group?.id ?? ""} />
                <Button type="submit" variant="outline">
                  Hapus
                </Button>
              </form>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
