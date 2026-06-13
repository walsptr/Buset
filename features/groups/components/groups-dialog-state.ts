import { buildDialogHref, isDialogType } from "@/features/shared/dialog-state";

export const GROUPS_DIALOGS = [
  "create",
  "edit",
  "manage-members",
  "manage-policies",
  "delete",
] as const;

export type GroupsDialogType = (typeof GROUPS_DIALOGS)[number];

export function isGroupsDialogType(value?: string): value is GroupsDialogType {
  return isDialogType(value, GROUPS_DIALOGS);
}

export function buildGroupsDialogHref(
  pathname: string,
  searchParams: URLSearchParams,
  input?: {
    dialog?: GroupsDialogType;
    id?: string;
  }
) {
  return buildDialogHref(pathname, searchParams, input);
}
