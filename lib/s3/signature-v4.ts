import { createHash, createHmac, timingSafeEqual } from "node:crypto";

import { EMPTY_SHA256_HASH, S3_SERVICE_NAME } from "@/lib/s3/constants";
import { S3Error } from "@/lib/s3/errors";
import {
  getCanonicalQueryString,
  getCanonicalQueryStringWithoutKeys,
  getCanonicalUri,
  getRequiredSearchParam,
  normalizeHeaderValue,
} from "@/lib/s3/request";
import type {
  ParsedAuthorizationHeader,
  ParsedPresignedQueryAuthorization,
} from "@/lib/s3/types";

const MAX_PRESIGNED_URL_EXPIRY_SECONDS = 604800;
const MAX_FUTURE_CLOCK_SKEW_MS = 15 * 60 * 1000;

function sha256Hex(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function hmac(key: Buffer | string, value: string) {
  return createHmac("sha256", key).update(value).digest();
}

function getHeader(request: Request, name: string) {
  if (name.toLowerCase() === "host") {
    return request.headers.get(name) ?? new URL(request.url).host;
  }

  return request.headers.get(name);
}

function parseCredentialScope(value: string) {
  const [accessKeyId, credentialDate, region, service, terminal] = value.split("/");

  if (!accessKeyId || !credentialDate || !region || !service || terminal !== "aws4_request") {
    throw new Error("SignatureDoesNotMatch");
  }

  return {
    accessKeyId,
    credentialDate,
    region,
    service,
  };
}

export function parseAuthorizationHeader(value: string): ParsedAuthorizationHeader {
  const [algorithm, remainder] = value.split(" ", 2);

  if (!algorithm || !remainder) {
    throw new Error("SignatureDoesNotMatch");
  }

  const parts = Object.fromEntries(
    remainder.split(", ").map((entry) => {
      const [key, rawValue] = entry.split("=", 2);
      return [key, rawValue];
    })
  );

  const credential = parts.Credential;
  const signedHeaders = parts.SignedHeaders;
  const signature = parts.Signature;

  if (!credential || !signedHeaders || !signature) {
    throw new Error("SignatureDoesNotMatch");
  }

  const parsedScope = parseCredentialScope(credential);

  return {
    algorithm,
    accessKeyId: parsedScope.accessKeyId,
    credentialDate: parsedScope.credentialDate,
    region: parsedScope.region,
    service: parsedScope.service,
    signedHeaders: signedHeaders.split(";"),
    signature,
  };
}

export function parsePresignedQueryAuthorization(
  request: Request
): ParsedPresignedQueryAuthorization {
  const searchParams = new URL(request.url).searchParams;
  const algorithm = getRequiredSearchParam(searchParams, "X-Amz-Algorithm");
  const credential = getRequiredSearchParam(searchParams, "X-Amz-Credential");
  const amzDate = getRequiredSearchParam(searchParams, "X-Amz-Date");
  const expires = getRequiredSearchParam(searchParams, "X-Amz-Expires");
  const signedHeaders = getRequiredSearchParam(searchParams, "X-Amz-SignedHeaders");
  const signature = getRequiredSearchParam(searchParams, "X-Amz-Signature");
  const parsedScope = parseCredentialScope(credential);

  if (!/^\d+$/.test(expires)) {
    throw new S3Error("InvalidArgument", "X-Amz-Expires harus berupa angka bulat positif.");
  }

  const expiresSeconds = Number.parseInt(expires, 10);

  if (
    Number.isNaN(expiresSeconds) ||
    expiresSeconds < 1 ||
    expiresSeconds > MAX_PRESIGNED_URL_EXPIRY_SECONDS
  ) {
    throw new S3Error(
      "InvalidArgument",
      `X-Amz-Expires harus berada pada rentang 1-${MAX_PRESIGNED_URL_EXPIRY_SECONDS} detik.`
    );
  }

  const normalizedSignedHeaders = signedHeaders
    .split(";")
    .map((header) => header.trim().toLowerCase())
    .filter(Boolean);

  if (normalizedSignedHeaders.length === 0) {
    throw new Error("SignatureDoesNotMatch");
  }

  return {
    algorithm,
    accessKeyId: parsedScope.accessKeyId,
    credentialDate: parsedScope.credentialDate,
    region: parsedScope.region,
    service: parsedScope.service,
    signedHeaders: normalizedSignedHeaders,
    signature,
    amzDate,
    expiresSeconds,
  };
}

function buildCanonicalHeaders(request: Request, signedHeaders: string[]) {
  const lines = signedHeaders.map((headerName) => {
    const value = getHeader(request, headerName);

    if (value === null) {
      throw new Error("SignatureDoesNotMatch");
    }

    return `${headerName}:${normalizeHeaderValue(value)}\n`;
  });

  return lines.join("");
}

export function getPayloadHash(request: Request) {
  const hash = getHeader(request, "x-amz-content-sha256");

  if (!hash || hash === "UNSIGNED-PAYLOAD") {
    return EMPTY_SHA256_HASH;
  }

  return hash;
}

export function buildCanonicalRequest(request: Request, signedHeaders: string[]) {
  const url = new URL(request.url);
  const canonicalHeaders = buildCanonicalHeaders(request, signedHeaders);
  const payloadHash = getPayloadHash(request);

  return [
    request.method.toUpperCase(),
    getCanonicalUri(url.pathname),
    getCanonicalQueryString(url.searchParams),
    canonicalHeaders,
    signedHeaders.join(";"),
    payloadHash,
  ].join("\n");
}

export function buildCanonicalRequestForPresignedUrl(
  request: Request,
  authorization: ParsedPresignedQueryAuthorization
) {
  const url = new URL(request.url);
  const canonicalHeaders = buildCanonicalHeaders(request, authorization.signedHeaders);

  return [
    request.method.toUpperCase(),
    getCanonicalUri(url.pathname),
    getCanonicalQueryStringWithoutKeys(url.searchParams, ["X-Amz-Signature"]),
    canonicalHeaders,
    authorization.signedHeaders.join(";"),
    "UNSIGNED-PAYLOAD",
  ].join("\n");
}

export function buildStringToSign(
  request: Request,
  authorization: ParsedAuthorizationHeader,
  canonicalRequest: string
) {
  const amzDate = getHeader(request, "x-amz-date");

  if (!amzDate) {
    throw new Error("SignatureDoesNotMatch");
  }

  return [
    authorization.algorithm,
    amzDate,
    `${authorization.credentialDate}/${authorization.region}/${authorization.service}/aws4_request`,
    sha256Hex(canonicalRequest),
  ].join("\n");
}

export function buildStringToSignForPresignedUrl(
  authorization: ParsedPresignedQueryAuthorization,
  canonicalRequest: string
) {
  return [
    authorization.algorithm,
    authorization.amzDate,
    `${authorization.credentialDate}/${authorization.region}/${authorization.service}/aws4_request`,
    sha256Hex(canonicalRequest),
  ].join("\n");
}

export function parseAmzDate(value: string) {
  if (!/^\d{8}T\d{6}Z$/.test(value)) {
    throw new Error("SignatureDoesNotMatch");
  }

  const year = Number.parseInt(value.slice(0, 4), 10);
  const month = Number.parseInt(value.slice(4, 6), 10);
  const day = Number.parseInt(value.slice(6, 8), 10);
  const hour = Number.parseInt(value.slice(9, 11), 10);
  const minute = Number.parseInt(value.slice(11, 13), 10);
  const second = Number.parseInt(value.slice(13, 15), 10);
  const parsed = new Date(Date.UTC(year, month - 1, day, hour, minute, second));

  if (Number.isNaN(parsed.getTime())) {
    throw new Error("SignatureDoesNotMatch");
  }

  return parsed;
}

function assertPresignedUrlStillValid(authorization: ParsedPresignedQueryAuthorization) {
  const requestDate = parseAmzDate(authorization.amzDate);
  const now = Date.now();
  const requestTime = requestDate.getTime();
  const expiresAt = requestTime + authorization.expiresSeconds * 1000;

  if (requestTime - now > MAX_FUTURE_CLOCK_SKEW_MS) {
    throw new S3Error("AccessDenied", "Presigned URL memiliki timestamp yang terlalu jauh di masa depan.");
  }

  if (now > expiresAt) {
    throw new S3Error("AccessDenied", "Presigned URL sudah kedaluwarsa.");
  }
}

export function deriveSigningKey(secretKey: string, date: string, region: string, service: string) {
  const dateKey = hmac(`AWS4${secretKey}`, date);
  const regionKey = hmac(dateKey, region);
  const serviceKey = hmac(regionKey, service);
  return hmac(serviceKey, "aws4_request");
}

export function verifySignatureV4(
  request: Request,
  authorization: ParsedAuthorizationHeader,
  secretKey: string
) {
  if (authorization.algorithm !== "AWS4-HMAC-SHA256") {
    throw new Error("SignatureDoesNotMatch");
  }

  if (authorization.service !== S3_SERVICE_NAME) {
    throw new Error("SignatureDoesNotMatch");
  }

  const canonicalRequest = buildCanonicalRequest(request, authorization.signedHeaders);
  const stringToSign = buildStringToSign(request, authorization, canonicalRequest);
  const signingKey = deriveSigningKey(
    secretKey,
    authorization.credentialDate,
    authorization.region,
    authorization.service
  );
  const expectedSignature = createHmac("sha256", signingKey).update(stringToSign).digest("hex");
  const left = Buffer.from(expectedSignature, "utf8");
  const right = Buffer.from(authorization.signature, "utf8");

  if (left.byteLength !== right.byteLength || !timingSafeEqual(left, right)) {
    throw new Error("SignatureDoesNotMatch");
  }
}

export function verifyPresignedSignatureV4(
  request: Request,
  authorization: ParsedPresignedQueryAuthorization,
  secretKey: string
) {
  if (authorization.algorithm !== "AWS4-HMAC-SHA256") {
    throw new Error("SignatureDoesNotMatch");
  }

  if (authorization.service !== S3_SERVICE_NAME) {
    throw new Error("SignatureDoesNotMatch");
  }

  assertPresignedUrlStillValid(authorization);

  const canonicalRequest = buildCanonicalRequestForPresignedUrl(request, authorization);
  const stringToSign = buildStringToSignForPresignedUrl(authorization, canonicalRequest);
  const signingKey = deriveSigningKey(
    secretKey,
    authorization.credentialDate,
    authorization.region,
    authorization.service
  );
  const expectedSignature = createHmac("sha256", signingKey).update(stringToSign).digest("hex");
  const left = Buffer.from(expectedSignature, "utf8");
  const right = Buffer.from(authorization.signature, "utf8");

  if (left.byteLength !== right.byteLength || !timingSafeEqual(left, right)) {
    throw new Error("SignatureDoesNotMatch");
  }
}
