import Link from "next/link";

import { createPolicyAction, updatePolicyAction } from "@/app/(dashboard)/settings/policies/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type EditablePolicy = {
  id: string;
  name: string;
  description: string | null;
  documentText: string;
};

export function PolicyForm({
  policy,
}: Readonly<{
  policy?: EditablePolicy;
}>) {
  const isEdit = Boolean(policy);

  return (
    <form action={isEdit ? updatePolicyAction : createPolicyAction} className="space-y-4">
      {isEdit ? <input type="hidden" name="id" value={policy?.id} /> : null}

      <div className="space-y-2">
        <Label htmlFor="name">Nama policy</Label>
        <Input
          id="name"
          name="name"
          placeholder="Read Only Buckets"
          defaultValue={policy?.name}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Deskripsi</Label>
        <Input
          id="description"
          name="description"
          placeholder="Akses baca object untuk bucket tertentu"
          defaultValue={policy?.description ?? ""}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="document">Document JSON</Label>
        <textarea
          id="document"
          name="document"
          required
          defaultValue={
            policy?.documentText ??
            `{
  "effect": "allow",
  "actions": ["object:get", "object:list"],
  "resources": ["object:documents/*", "bucket:documents"]
}`
          }
          className="min-h-52 w-full rounded-2xl border border-input bg-input/30 px-3 py-3 text-sm"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit">{isEdit ? "Simpan perubahan" : "Buat policy"}</Button>
        {isEdit ? (
          <Link href="/settings/policies" className={buttonVariants({ variant: "outline" })}>
            Batal edit
          </Link>
        ) : null}
      </div>
    </form>
  );
}
