import { deriveSecretKey } from "@/lib/auth/api-key";
import { S3Error } from "@/lib/s3/errors";
import { getS3Region } from "@/lib/s3/env";
import {
  parseAuthorizationHeader,
  parsePresignedQueryAuthorization,
  verifyPresignedSignatureV4,
  verifySignatureV4,
} from "@/lib/s3/signature-v4";
import type { S3Principal } from "@/lib/s3/types";
import { authenticateApiKeyAccessKey } from "@/services/api-key-service";

function buildPrincipal(apiKey: Awaited<ReturnType<typeof authenticateApiKeyAccessKey>>): S3Principal {
  return {
    actorType: "service_account",
    actorId: apiKey.serviceAccountId,
    actorName: apiKey.serviceAccountName,
    accessKey: apiKey.accessKey,
    isActive: apiKey.isActive && apiKey.serviceAccountIsActive,
  };
}

export async function authenticateS3Request(
  request: Request,
  options?: {
    allowPresigned?: boolean;
  }
): Promise<S3Principal> {
  const authorizationHeader = request.headers.get("authorization");
  const region = getS3Region();

  if (authorizationHeader) {
    const parsedAuthorization = parseAuthorizationHeader(authorizationHeader);

    if (parsedAuthorization.region !== region) {
      throw new S3Error(
        "SignatureDoesNotMatch",
        `Region signing harus ${region} untuk phase ini.`
      );
    }

    const apiKey = await authenticateApiKeyAccessKey(parsedAuthorization.accessKeyId);
    verifySignatureV4(request, parsedAuthorization, deriveSecretKey(apiKey.accessKey));

    return buildPrincipal(apiKey);
  }

  if (!options?.allowPresigned) {
    throw new S3Error("AccessDenied", "Authorization header wajib diisi.");
  }

  const parsedAuthorization = parsePresignedQueryAuthorization(request);

  if (parsedAuthorization.region !== region) {
    throw new S3Error(
      "SignatureDoesNotMatch",
      `Region signing harus ${region} untuk phase ini.`
    );
  }

  const apiKey = await authenticateApiKeyAccessKey(parsedAuthorization.accessKeyId);
  verifyPresignedSignatureV4(request, parsedAuthorization, deriveSecretKey(apiKey.accessKey));

  return buildPrincipal(apiKey);
}
