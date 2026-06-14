import { generatePresignedUrlAction } from "@/app/(dashboard)/settings/api-keys/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type ApiKeyOption = {
  id: string;
  accessKey: string;
  serviceAccountName: string;
  isActive: boolean;
  serviceAccountIsActive: boolean;
};

type GeneratedPresignedUrl = {
  apiKeyId: string;
  accessKey: string;
  method: "PUT" | "GET";
  bucket: string;
  objectKey: string;
  expiresIn: number;
  expiresAt: string;
  url: string;
  curlCommand: string;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function PresignedUrlForm({
  apiKeys,
  generatedPresignedUrl,
}: Readonly<{
  apiKeys: ApiKeyOption[];
  generatedPresignedUrl?: GeneratedPresignedUrl;
}>) {
  const activeApiKeys = apiKeys.filter((item) => item.isActive && item.serviceAccountIsActive);

  return (
    <div className="space-y-6">
      <form action={generatePresignedUrlAction} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="apiKeyId">API key</Label>
          <Select
            name="apiKeyId"
            required
            defaultValue={generatedPresignedUrl?.apiKeyId}
            disabled={activeApiKeys.length === 0}
          >
            <SelectTrigger id="apiKeyId">
              <SelectValue
                placeholder={
                  activeApiKeys.length > 0 ? "Pilih API key aktif" : "Belum ada API key aktif"
                }
              />
            </SelectTrigger>
            <SelectContent>
              {activeApiKeys.map((apiKey) => (
                <SelectItem key={apiKey.id} value={apiKey.id}>
                  {apiKey.accessKey} - {apiKey.serviceAccountName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="secretKey">Secret key</Label>
          <Input
            id="secretKey"
            name="secretKey"
            type="password"
            placeholder="Masukkan secret key yang Anda simpan"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="method">Method</Label>
            <Select
              name="method"
              defaultValue={generatedPresignedUrl?.method ?? "PUT"}
            >
              <SelectTrigger id="method">
                <SelectValue placeholder="Pilih method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PUT">PUT upload</SelectItem>
                <SelectItem value="GET">GET download</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="expiresIn">Expiry (detik)</Label>
            <Input
              id="expiresIn"
              name="expiresIn"
              type="number"
              min={1}
              max={604800}
              defaultValue={generatedPresignedUrl?.expiresIn ?? 900}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="bucket">Bucket</Label>
          <Input
            id="bucket"
            name="bucket"
            placeholder="contoh: backup"
            defaultValue={generatedPresignedUrl?.bucket}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="objectKey">Object key</Label>
          <Input
            id="objectKey"
            name="objectKey"
            placeholder="contoh: documents/report.pdf"
            defaultValue={generatedPresignedUrl?.objectKey}
            required
          />
        </div>

        <Button type="submit" disabled={activeApiKeys.length === 0}>
          Generate presigned URL
        </Button>
      </form>

      {generatedPresignedUrl ? (
        <div className="space-y-4 rounded-2xl border bg-muted/20 p-4">
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <span className="text-muted-foreground">Access key</span>
              <div className="font-mono text-xs">{generatedPresignedUrl.accessKey}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Method</span>
              <div>{generatedPresignedUrl.method}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Bucket</span>
              <div>{generatedPresignedUrl.bucket}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Object key</span>
              <div className="break-all">{generatedPresignedUrl.objectKey}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Expiry</span>
              <div>{generatedPresignedUrl.expiresIn} detik</div>
            </div>
            <div>
              <span className="text-muted-foreground">Berlaku sampai</span>
              <div>{formatDate(generatedPresignedUrl.expiresAt)}</div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="presignedUrl">Presigned URL</Label>
            <textarea
              id="presignedUrl"
              readOnly
              value={generatedPresignedUrl.url}
              className="min-h-28 w-full rounded-2xl border bg-background px-3 py-2 text-xs"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="curlCommand">Smoke test curl</Label>
            <textarea
              id="curlCommand"
              readOnly
              value={generatedPresignedUrl.curlCommand}
              className="min-h-24 w-full rounded-2xl border bg-background px-3 py-2 font-mono text-xs"
            />
          </div>

          <div className="rounded-2xl border border-dashed bg-background/60 px-4 py-3 text-sm text-muted-foreground">
            {generatedPresignedUrl.method === "PUT"
              ? "Upload membutuhkan bucket yang memiliki default storage verified. Permission service account tetap dicek saat URL dipakai."
              : "Download membutuhkan object yang sudah ada. Permission service account tetap dicek saat URL dipakai."}
          </div>
        </div>
      ) : null}
    </div>
  );
}
