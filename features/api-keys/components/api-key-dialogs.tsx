"use client";

import { startTransition } from "react";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { clearGeneratedPresignedUrlAction } from "@/app/(dashboard)/settings/api-keys/actions";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ApiKeyForm } from "@/features/api-keys/components/api-key-form";
import { buildApiKeysDialogHref } from "@/features/api-keys/components/api-keys-dialog-state";
import { PresignedUrlForm } from "@/features/api-keys/components/presigned-url-form";

type ServiceAccountOption = {
  id: string;
  name: string;
  isActive: boolean;
};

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

function useCloseDialog(options?: {
  clearGeneratedPresignedUrl?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      if (options?.clearGeneratedPresignedUrl) {
        startTransition(async () => {
          await clearGeneratedPresignedUrlAction();
        });
      }

      router.replace(
        buildApiKeysDialogHref(pathname, new URLSearchParams(searchParams.toString())),
        { scroll: false }
      );
    }
  };
}

export function CreateApiKeyDialog({
  open,
  serviceAccounts,
}: Readonly<{
  open: boolean;
  serviceAccounts: ServiceAccountOption[];
}>) {
  const handleOpenChange = useCloseDialog();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Generate API key</DialogTitle>
          <DialogDescription>
            Access key dan secret key dipakai untuk autentikasi `AWS Signature V4` pada endpoint
            `/s3`.
          </DialogDescription>
        </DialogHeader>
        <ApiKeyForm serviceAccounts={serviceAccounts} />
      </DialogContent>
    </Dialog>
  );
}

export function GeneratePresignedUrlDialog({
  open,
  apiKeys,
  generatedPresignedUrl,
}: Readonly<{
  open: boolean;
  apiKeys: ApiKeyOption[];
  generatedPresignedUrl?: GeneratedPresignedUrl;
}>) {
  const handleOpenChange = useCloseDialog({
    clearGeneratedPresignedUrl: Boolean(generatedPresignedUrl),
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Generate presigned URL</DialogTitle>
          <DialogDescription>
            Buat presigned URL `PUT` atau `GET` untuk endpoint `/s3`, lalu pakai hasilnya
            langsung untuk smoke test `curl`.
          </DialogDescription>
        </DialogHeader>
        <PresignedUrlForm apiKeys={apiKeys} generatedPresignedUrl={generatedPresignedUrl} />
      </DialogContent>
    </Dialog>
  );
}
