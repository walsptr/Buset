"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ServiceAccountForm } from "@/features/service-accounts/components/service-account-form";
import { ServiceAccountPolicyAssignmentForm } from "@/features/service-accounts/components/service-account-policy-assignment-form";
import { buildServiceAccountsDialogHref } from "@/features/service-accounts/components/service-accounts-dialog-state";

type EditableServiceAccount = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
};

type SelectedServiceAccount = {
  id: string;
  name: string;
};

type PolicyOption = {
  id: string;
  name: string;
};

type PolicyAssignment = {
  id: string;
  policyId: string;
  policyName: string;
};

function useCloseDialog() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      router.replace(
        buildServiceAccountsDialogHref(pathname, new URLSearchParams(searchParams.toString())),
        { scroll: false }
      );
    }
  };
}

export function CreateServiceAccountDialog({ open }: Readonly<{ open: boolean }>) {
  const handleOpenChange = useCloseDialog();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Tambah service account baru</DialogTitle>
          <DialogDescription>
            Service account dipakai untuk akses non-interaktif ke S3 API, script, backup job,
            dan aplikasi eksternal.
          </DialogDescription>
        </DialogHeader>
        <ServiceAccountForm />
      </DialogContent>
    </Dialog>
  );
}

export function EditServiceAccountDialog({
  open,
  serviceAccount,
}: Readonly<{
  open: boolean;
  serviceAccount?: EditableServiceAccount;
}>) {
  const handleOpenChange = useCloseDialog();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit service account</DialogTitle>
          <DialogDescription>Perbarui principal non-interaktif sesuai kebutuhan.</DialogDescription>
        </DialogHeader>
        <ServiceAccountForm serviceAccount={serviceAccount} />
      </DialogContent>
    </Dialog>
  );
}

export function ServiceAccountPoliciesDialog({
  open,
  serviceAccount,
  policies,
  assignments,
}: Readonly<{
  open: boolean;
  serviceAccount?: SelectedServiceAccount;
  policies: PolicyOption[];
  assignments: PolicyAssignment[];
}>) {
  const handleOpenChange = useCloseDialog();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Service account policies</DialogTitle>
          <DialogDescription>
            {serviceAccount
              ? `Pasang policy untuk principal ${serviceAccount.name}.`
              : "Pilih service account yang valid."}
          </DialogDescription>
        </DialogHeader>
        <ServiceAccountPolicyAssignmentForm
          serviceAccount={serviceAccount}
          policies={policies}
          assignments={assignments}
        />
      </DialogContent>
    </Dialog>
  );
}
