"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PolicyForm } from "@/features/policies/components/policy-form";
import { buildPoliciesDialogHref } from "@/features/policies/components/policies-dialog-state";

type EditablePolicy = {
  id: string;
  name: string;
  description: string | null;
  documentText: string;
};

function useCloseDialog() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      router.replace(
        buildPoliciesDialogHref(pathname, new URLSearchParams(searchParams.toString())),
        { scroll: false }
      );
    }
  };
}

export function CreatePolicyDialog({ open }: Readonly<{ open: boolean }>) {
  const handleOpenChange = useCloseDialog();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Tambah policy baru</DialogTitle>
          <DialogDescription>
            Document policy menerima JSON dengan format `effect`, `actions`, dan `resources`, atau
            object `statements`.
          </DialogDescription>
        </DialogHeader>
        <PolicyForm />
      </DialogContent>
    </Dialog>
  );
}

export function EditPolicyDialog({
  open,
  policy,
}: Readonly<{
  open: boolean;
  policy?: EditablePolicy;
}>) {
  const handleOpenChange = useCloseDialog();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit policy</DialogTitle>
          <DialogDescription>
            Perbarui nama, deskripsi, atau dokumen policy JSON sesuai kebutuhan.
          </DialogDescription>
        </DialogHeader>
        <PolicyForm policy={policy} />
      </DialogContent>
    </Dialog>
  );
}
