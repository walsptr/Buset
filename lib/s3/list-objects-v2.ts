import { S3Error } from "@/lib/s3/errors";
import { getOptionalSearchParam } from "@/lib/s3/request";
import type { ParsedListObjectsV2Params } from "@/lib/s3/types";

const DEFAULT_MAX_KEYS = 1000;

export function encodeContinuationToken(objectKey: string) {
  return Buffer.from(objectKey, "utf8").toString("base64url");
}

export function decodeContinuationToken(token: string) {
  try {
    if (!/^[A-Za-z0-9_-]+$/.test(token)) {
      throw new Error("invalid-token-format");
    }

    const decoded = Buffer.from(token, "base64url").toString("utf8");

    if (!decoded || encodeContinuationToken(decoded) !== token) {
      throw new Error("invalid-token-value");
    }

    return decoded;
  } catch {
    throw new S3Error("InvalidArgument", "Continuation token tidak valid.");
  }
}

export function parseListObjectsV2Params(request: Request): ParsedListObjectsV2Params {
  const url = new URL(request.url);
  const listType = url.searchParams.get("list-type");

  if (listType !== "2") {
    throw new S3Error(
      "InvalidRequest",
      "Route bucket GET pada phase ini hanya mendukung list-type=2."
    );
  }

  const maxKeysRaw = url.searchParams.get("max-keys");
  const maxKeys = maxKeysRaw ? Number(maxKeysRaw) : DEFAULT_MAX_KEYS;

  if (!Number.isInteger(maxKeys) || maxKeys < 0 || maxKeys > DEFAULT_MAX_KEYS) {
    throw new S3Error(
      "InvalidArgument",
      "Parameter max-keys harus integer antara 0 dan 1000."
    );
  }

  const continuationTokenRaw = getOptionalSearchParam(url.searchParams, "continuation-token");

  return {
    prefix: getOptionalSearchParam(url.searchParams, "prefix"),
    rawContinuationToken: continuationTokenRaw,
    startAfter: getOptionalSearchParam(url.searchParams, "start-after"),
    continuationToken: continuationTokenRaw
      ? decodeContinuationToken(continuationTokenRaw)
      : undefined,
    maxKeys,
  };
}
