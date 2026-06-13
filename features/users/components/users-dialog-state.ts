export const USERS_DIALOGS = [
  "create",
  "reset-password",
  "assign-policy",
  "delete",
] as const;

export type UsersDialogType = (typeof USERS_DIALOGS)[number];

export function isUsersDialogType(value?: string): value is UsersDialogType {
  return USERS_DIALOGS.includes(value as UsersDialogType);
}

export function buildUsersDialogHref(
  pathname: string,
  searchParams: URLSearchParams,
  input?: {
    dialog?: UsersDialogType;
    userId?: string;
  }
) {
  const nextSearchParams = new URLSearchParams(searchParams.toString());
  nextSearchParams.delete("dialog");
  nextSearchParams.delete("user");

  if (input?.dialog) {
    nextSearchParams.set("dialog", input.dialog);
  }

  if (input?.userId) {
    nextSearchParams.set("user", input.userId);
  }

  const query = nextSearchParams.toString();
  return query ? `${pathname}?${query}` : pathname;
}
