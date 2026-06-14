"use client";

import { startTransition, useRef, useState } from "react";

import { clearGeneratedApiKeyCredentialAction } from "@/app/(dashboard)/settings/api-keys/actions";
import { FlashToast } from "@/components/flash-toast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ApiKeysDialogType } from "@/features/api-keys/components/api-keys-dialog-state";
import { ApiKeysTable } from "@/features/api-keys/components/api-keys-table";

type ServiceAccountOption = {
  id: string;
  name: string;
  isActive: boolean;
};

type ApiKeyRow = {
  id: string;
  serviceAccountId: string;
  serviceAccountName: string;
  accessKey: string;
  isActive: boolean;
  serviceAccountIsActive: boolean;
  createdAt: Date;
};

type GeneratedCredential = {
  accessKey: string;
  secretKey: string;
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

function GeneratedCredentialDialog({
  credential,
}: Readonly<{
  credential: GeneratedCredential;
}>) {
  const [open, setOpen] = useState(true);
  const hasClearedCredentialRef = useRef(false);

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);

    if (!nextOpen && !hasClearedCredentialRef.current) {
      hasClearedCredentialRef.current = true;

      startTransition(async () => {
        await clearGeneratedApiKeyCredentialAction();
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader className="pr-10">
          <DialogTitle>API key berhasil dibuat</DialogTitle>
          <DialogDescription>
            Simpan access key dan secret key ini sekarang. Nilai secret key hanya
            ditampilkan sekali setelah generate.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border bg-muted/30 px-4 py-3">
            <span className="block text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Access key
            </span>
            <code className="mt-2 block break-all text-xs text-foreground">
              {credential.accessKey}
            </code>
          </div>
          <div className="rounded-2xl border bg-amber-50 px-4 py-3 text-amber-950">
            <span className="block text-xs font-medium tracking-wide text-amber-800 uppercase">
              Secret key
            </span>
            <code className="mt-2 block break-all text-xs">
              {credential.secretKey}
            </code>
          </div>
        </div>

        <DialogFooter>
          <DialogClose render={<Button />}>Saya sudah simpan</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ApiKeysPage({
  serviceAccounts,
  apiKeys,
  activeDialog,
  generatedCredential,
  generatedPresignedUrl,
  message,
  error,
  pageError,
}: Readonly<{
  serviceAccounts: ServiceAccountOption[];
  apiKeys: ApiKeyRow[];
  activeDialog?: ApiKeysDialogType;
  generatedCredential?: GeneratedCredential;
  generatedPresignedUrl?: GeneratedPresignedUrl;
  message?: string;
  error?: string;
  pageError?: string;
}>) {
  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <FlashToast message={message} error={error} />
      {pageError ? (
        <div className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {pageError}
        </div>
      ) : null}

      {generatedCredential ? (
        <GeneratedCredentialDialog
          key={generatedCredential.accessKey}
          credential={generatedCredential}
        />
      ) : null}

      <ApiKeysTable
        apiKeys={apiKeys}
        serviceAccounts={serviceAccounts}
        activeDialog={activeDialog}
        generatedPresignedUrl={generatedPresignedUrl}
      />
    </div>
  );
}
