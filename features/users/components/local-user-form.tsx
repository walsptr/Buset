import { createLocalUserAction } from "@/app/(dashboard)/settings/users/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LocalUserForm() {
  return (
    <form action={createLocalUserAction} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="fullName">Nama lengkap</Label>
        <Input id="fullName" name="fullName" placeholder="User Operator" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="username">Username</Label>
        <Input id="username" name="username" placeholder="username" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" placeholder="operator@buset.dev" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">Password awal</Label>
        <Input id="password" name="password" type="password" placeholder="********" required />
      </div>
      <Button type="submit">Buat user local</Button>
    </form>
  );
}
