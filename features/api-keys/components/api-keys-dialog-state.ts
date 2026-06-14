import { buildDialogHref, isDialogType } from "@/features/shared/dialog-state";

export const API_KEYS_DIALOGS = ["create", "generate-presigned", "delete"] as const;

export type ApiKeysDialogType = (typeof API_KEYS_DIALOGS)[number];

export function isApiKeysDialogType(value?: string): value is ApiKeysDialogType {
  return isDialogType(value, API_KEYS_DIALOGS);
}

export function buildApiKeysDialogHref(
  pathname: string,
  searchParams: URLSearchParams,
  input?: {
    dialog?: ApiKeysDialogType;
    id?: string;
  }
) {
  return buildDialogHref(pathname, searchParams, input);
}
