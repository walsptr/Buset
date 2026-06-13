import { buildDialogHref, isDialogType } from "@/features/shared/dialog-state";

export const BOTS_DIALOGS = ["create", "edit", "delete"] as const;

export type BotsDialogType = (typeof BOTS_DIALOGS)[number];

export function isBotsDialogType(value?: string): value is BotsDialogType {
  return isDialogType(value, BOTS_DIALOGS);
}

export function buildBotsDialogHref(
  pathname: string,
  searchParams: URLSearchParams,
  input?: {
    dialog?: BotsDialogType;
    id?: string;
  }
) {
  return buildDialogHref(pathname, searchParams, input);
}
