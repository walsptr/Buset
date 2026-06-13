function encodeRfc3986(value: string) {
  return encodeURIComponent(value).replace(/[!'()*]/g, (char) =>
    `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

export function getCanonicalUri(pathname: string) {
  if (pathname === "/") {
    return "/";
  }

  return pathname
    .split("/")
    .map((segment) => encodeRfc3986(segment))
    .join("/");
}

export function getCanonicalQueryString(searchParams: URLSearchParams) {
  const pairs = [...searchParams.entries()].sort(([leftKey, leftValue], [rightKey, rightValue]) =>
    leftKey === rightKey ? leftValue.localeCompare(rightValue) : leftKey.localeCompare(rightKey)
  );

  return pairs
    .map(([key, value]) => `${encodeRfc3986(key)}=${encodeRfc3986(value)}`)
    .join("&");
}

export function getCanonicalQueryStringWithoutKeys(
  searchParams: URLSearchParams,
  keysToExclude: string[]
) {
  const excluded = new Set(keysToExclude);
  const filtered = new URLSearchParams();

  for (const [key, value] of searchParams.entries()) {
    if (!excluded.has(key)) {
      filtered.append(key, value);
    }
  }

  return getCanonicalQueryString(filtered);
}

export function normalizeHeaderValue(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

export function getObjectKeyFromSegments(segments: string[]) {
  return segments.join("/");
}

export function getOptionalSearchParam(searchParams: URLSearchParams, key: string) {
  const value = searchParams.get(key);
  return value && value.length > 0 ? value : undefined;
}

export function getRequiredSearchParam(searchParams: URLSearchParams, key: string) {
  const value = getOptionalSearchParam(searchParams, key);

  if (!value) {
    throw new Error("SignatureDoesNotMatch");
  }

  return value;
}
