import { resetLocalUserPasswordAction } from "@/app/(dashboard)/settings/users/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type SelectedUser = {
  id: string;
  email: string;
  username: string;
  authProvider: "local" | "supabase";
};

export function LocalUserPasswordResetForm({
  user,
}: Readonly<{
  user?: SelectedUser;
}>) {
  const isLocalUser = user?.authProvider === "local";

  if (!isLocalUser || !user) {
    return (
      <p className="text-sm text-muted-foreground">
        Pilih user local dari tabel untuk melakukan reset password.
      </p>
    );
  }

  return (
    <form action={resetLocalUserPasswordAction} className="grid gap-4">
      <input type="hidden" name="userId" value={user.id} />
      <div className="rounded-xl border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
        Target: {user.username} ({user.email})
      </div>
      <div className="grid gap-2">
        <Label htmlFor="resetPassword">Password baru</Label>
        <Input
          id="resetPassword"
          name="password"
          type="password"
          placeholder="********"
          required
        />
      </div>
      <Button type="submit" variant="outline">
        Reset password local
      </Button>
    </form>
  );
}
