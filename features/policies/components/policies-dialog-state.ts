import { buildDialogHref, isDialogType } from "@/features/shared/dialog-state";

export const POLICIES_DIALOGS = ["create", "edit", "delete"] as const;

export type PoliciesDialogType = (typeof POLICIES_DIALOGS)[number];

export function isPoliciesDialogType(value?: string): value is PoliciesDialogType {
  return isDialogType(value, POLICIES_DIALOGS);
}

export function buildPoliciesDialogHref(
  pathname: string,
  searchParams: URLSearchParams,
  input?: {
    dialog?: PoliciesDialogType;
    id?: string;
  }
) {
  return buildDialogHref(pathname, searchParams, input);
}
