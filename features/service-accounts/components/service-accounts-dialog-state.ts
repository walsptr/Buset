import { buildDialogHref, isDialogType } from "@/features/shared/dialog-state";

export const SERVICE_ACCOUNTS_DIALOGS = [
  "create",
  "edit",
  "manage-policies",
  "delete",
] as const;

export type ServiceAccountsDialogType = (typeof SERVICE_ACCOUNTS_DIALOGS)[number];

export function isServiceAccountsDialogType(
  value?: string
): value is ServiceAccountsDialogType {
  return isDialogType(value, SERVICE_ACCOUNTS_DIALOGS);
}

export function buildServiceAccountsDialogHref(
  pathname: string,
  searchParams: URLSearchParams,
  input?: {
    dialog?: ServiceAccountsDialogType;
    id?: string;
  }
) {
  return buildDialogHref(pathname, searchParams, input);
}
