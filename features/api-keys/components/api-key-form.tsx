import { createApiKeyAction } from "@/app/(dashboard)/settings/api-keys/actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
        <Select
          name="serviceAccountId"
          required
          disabled={activeAccounts.length === 0}
        >
          <SelectTrigger id="serviceAccountId">
            <SelectValue
              placeholder={
                activeAccounts.length > 0
                  ? "Pilih service account aktif"
                  : "Belum ada service account aktif"
              }
            />
          </SelectTrigger>
          <SelectContent>
            {activeAccounts.map((serviceAccount) => (
              <SelectItem key={serviceAccount.id} value={serviceAccount.id}>
                {serviceAccount.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button type="submit" disabled={activeAccounts.length === 0}>
        Generate credentials
      </Button>
    </form>
  );
}
