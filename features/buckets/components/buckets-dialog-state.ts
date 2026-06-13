import { buildDialogHref, isDialogType } from "@/features/shared/dialog-state";

export const BUCKETS_DIALOGS = [
  "create",
  "edit",
  "manage-objects",
  "upload-object",
  "delete",
] as const;

export type BucketsDialogType = (typeof BUCKETS_DIALOGS)[number];

export function isBucketsDialogType(value?: string): value is BucketsDialogType {
  return isDialogType(value, BUCKETS_DIALOGS);
}

export function buildBucketsDialogHref(
  pathname: string,
  searchParams: URLSearchParams,
  input?: {
    dialog?: BucketsDialogType;
    id?: string;
    q?: string;
  }
) {
  return buildDialogHref(pathname, searchParams, input);
}
