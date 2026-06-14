import { createHmac } from "node:crypto";

import {
  buildCanonicalRequestForPresignedUrl,
  buildStringToSignForPresignedUrl,
  deriveSigningKey,
} from "@/lib/s3/signature-v4";
import type { ParsedPresignedQueryAuthorization } from "@/lib/s3/types";

type BuildPresignedObjectUrlInput = {
  method: "PUT" | "GET";
  baseUrl: string;
  bucket: string;
  objectKey: string;
  accessKey: string;
  secretKey: string;
  region: string;
  expiresInSeconds: number;
};

function formatAmzDate(date: Date) {
  const year = date.getUTCFullYear();
  const month = `${date.getUTCMonth() + 1}`.padStart(2, "0");
  const day = `${date.getUTCDate()}`.padStart(2, "0");
  const hour = `${date.getUTCHours()}`.padStart(2, "0");
  const minute = `${date.getUTCMinutes()}`.padStart(2, "0");
  const second = `${date.getUTCSeconds()}`.padStart(2, "0");

  return `${year}${month}${day}T${hour}${minute}${second}Z`;
}

function formatCredentialDate(date: Date) {
  const year = date.getUTCFullYear();
  const month = `${date.getUTCMonth() + 1}`.padStart(2, "0");
  const day = `${date.getUTCDate()}`.padStart(2, "0");
  return `${year}${month}${day}`;
}

function buildObjectPath(bucket: string, objectKey: string) {
  const encodedKey = objectKey
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  return `/s3/${encodeURIComponent(bucket)}/${encodedKey}`;
}

export function buildPresignedObjectUrl(input: BuildPresignedObjectUrlInput) {
  const now = new Date();
  const amzDate = formatAmzDate(now);
  const credentialDate = formatCredentialDate(now);
  const url = new URL(input.baseUrl);

  url.pathname = buildObjectPath(input.bucket, input.objectKey);
  url.search = "";
  url.searchParams.set("X-Amz-Algorithm", "AWS4-HMAC-SHA256");
  url.searchParams.set(
    "X-Amz-Credential",
    `${input.accessKey}/${credentialDate}/${input.region}/s3/aws4_request`
  );
  url.searchParams.set("X-Amz-Date", amzDate);
  url.searchParams.set("X-Amz-Expires", String(input.expiresInSeconds));
  url.searchParams.set("X-Amz-SignedHeaders", "host");

  const authorization: ParsedPresignedQueryAuthorization = {
    algorithm: "AWS4-HMAC-SHA256",
    accessKeyId: input.accessKey,
    credentialDate,
    region: input.region,
    service: "s3",
    signedHeaders: ["host"],
    signature: "",
    amzDate,
    expiresSeconds: input.expiresInSeconds,
  };

  const request = new Request(url.toString(), {
    method: input.method,
    headers: {
      host: url.host,
    },
  });
  const canonicalRequest = buildCanonicalRequestForPresignedUrl(request, authorization);
  const stringToSign = buildStringToSignForPresignedUrl(authorization, canonicalRequest);
  const signingKey = deriveSigningKey(input.secretKey, credentialDate, input.region, "s3");
  const signature = createHmac("sha256", signingKey).update(stringToSign).digest("hex");

  url.searchParams.set("X-Amz-Signature", signature);

  return {
    url: url.toString(),
    expiresAt: new Date(now.getTime() + input.expiresInSeconds * 1000),
  };
}
