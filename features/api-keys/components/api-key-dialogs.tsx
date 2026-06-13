"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ApiKeyForm } from "@/features/api-keys/components/api-key-form";
import { buildApiKeysDialogHref } from "@/features/api-keys/components/api-keys-dialog-state";

type ServiceAccountOption = {
  id: string;
  name: string;
  isActive: boolean;
};

function useCloseDialog() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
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
