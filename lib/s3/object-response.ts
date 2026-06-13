export function buildObjectHeaders(input: {
  etag: string;
  contentLength: bigint;
  contentType: string;
  lastModified: Date;
}) {
  return {
    ETag: `"${input.etag}"`,
    "Content-Length": input.contentLength.toString(),
    "Content-Type": input.contentType,
    "Last-Modified": input.lastModified.toUTCString(),
  };
}
