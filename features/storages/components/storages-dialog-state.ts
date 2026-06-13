import { buildDialogHref, isDialogType } from "@/features/shared/dialog-state";

export const STORAGES_DIALOGS = ["create", "edit", "delete"] as const;

export type StoragesDialogType = (typeof STORAGES_DIALOGS)[number];

export function isStoragesDialogType(value?: string): value is StoragesDialogType {
  return isDialogType(value, STORAGES_DIALOGS);
}

export function buildStoragesDialogHref(
  pathname: string,
  searchParams: URLSearchParams,
  input?: {
    dialog?: StoragesDialogType;
    id?: string;
  }
) {
  return buildDialogHref(pathname, searchParams, input);
}
