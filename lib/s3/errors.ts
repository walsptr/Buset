type S3ErrorCode =
  | "AccessDenied"
  | "InvalidAccessKeyId"
  | "SignatureDoesNotMatch"
  | "NoSuchBucket"
  | "NoSuchKey"
  | "BucketAlreadyOwnedByYou"
  | "BucketNotEmpty"
  | "InvalidRequest"
  | "InvalidArgument"
  | "NotImplemented";

const STATUS_BY_CODE: Record<S3ErrorCode, number> = {
  AccessDenied: 403,
  InvalidAccessKeyId: 403,
  SignatureDoesNotMatch: 403,
  NoSuchBucket: 404,
  NoSuchKey: 404,
  BucketAlreadyOwnedByYou: 409,
  BucketNotEmpty: 409,
  InvalidRequest: 400,
  InvalidArgument: 400,
  NotImplemented: 501,
};

export class S3Error extends Error {
  code: S3ErrorCode;
  status: number;

  constructor(code: S3ErrorCode, message?: string) {
    super(message ?? code);
    this.code = code;
    this.status = STATUS_BY_CODE[code];
  }
}

export function toS3Error(error: unknown) {
  if (error instanceof S3Error) {
    return error;
  }

  if (error instanceof Error) {
    switch (error.message) {
      case "InvalidAccessKeyId":
        return new S3Error("InvalidAccessKeyId", "Access key yang digunakan tidak dikenal.");
      case "SignatureDoesNotMatch":
        return new S3Error("SignatureDoesNotMatch", "Signature AWS Signature V4 tidak cocok.");
      case "AccessDenied":
        return new S3Error("AccessDenied", "API key atau service account tidak aktif.");
      default:
        break;
    }

    if (error.message.includes("sudah digunakan")) {
      return new S3Error("BucketAlreadyOwnedByYou", error.message);
    }

    if (error.message.includes("Object key tidak ditemukan")) {
      return new S3Error("NoSuchKey", error.message);
    }

    if (error.message.includes("Bucket tidak ditemukan")) {
      return new S3Error("NoSuchBucket", error.message);
    }

    if (error.message.includes("masih berisi object")) {
      return new S3Error("BucketNotEmpty", error.message);
    }

    return new S3Error("InvalidRequest", error.message);
  }

  return new S3Error("InvalidRequest", "Request S3 tidak valid.");
}
