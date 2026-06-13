export function isDialogType<T extends readonly string[]>(
  value: string | undefined,
  allowed: T
): value is T[number] {
  return allowed.includes(value as T[number]);
}

export function buildDialogHref(
  pathname: string,
  searchParams: URLSearchParams,
  input?: {
    dialog?: string;
    id?: string;
    q?: string;
  }
) {
  const nextSearchParams = new URLSearchParams(searchParams.toString());
  nextSearchParams.delete("dialog");
  nextSearchParams.delete("id");
  nextSearchParams.delete("q");

  if (input?.dialog) {
    nextSearchParams.set("dialog", input.dialog);
  }

  if (input?.id) {
    nextSearchParams.set("id", input.id);
  }

  if (input?.q) {
    nextSearchParams.set("q", input.q);
  }

  const query = nextSearchParams.toString();
  return query ? `${pathname}?${query}` : pathname;
}
