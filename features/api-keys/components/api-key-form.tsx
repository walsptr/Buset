import { createApiKeyAction } from "@/app/(dashboard)/settings/api-keys/actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type ServiceAccountOption = {
  id: string;
  name: string;
  isActive: boolean;
};

export function ApiKeyForm({
  serviceAccounts,
}: Readonly<{
  serviceAccounts: ServiceAccountOption[];
}>) {
  const activeAccounts = serviceAccounts.filter((item) => item.isActive);

  return (
    <form action={createApiKeyAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="serviceAccountId">Service account</Label>
        <select
          id="serviceAccountId"
          name="serviceAccountId"
          required
          disabled={activeAccounts.length === 0}
          className="flex h-9 w-full rounded-4xl border border-input bg-input/30 px-3 py-2 text-sm"
        >
          <option value="">
            {activeAccounts.length > 0
              ? "Pilih service account aktif"
              : "Belum ada service account aktif"}
          </option>
          {activeAccounts.map((serviceAccount) => (
            <option key={serviceAccount.id} value={serviceAccount.id}>
              {serviceAccount.name}
            </option>
          ))}
        </select>
      </div>

      <Button type="submit" disabled={activeAccounts.length === 0}>
        Generate credentials
      </Button>
    </form>
  );
}
