import { NextResponse } from "next/server";

import { S3_ACTION_MAP } from "@/lib/permissions/action-map";
import { GLOBAL_RESOURCE } from "@/lib/permissions/constants";
import { listBucketsForS3 } from "@/repositories/bucket-repository";
import { writeAuditLog } from "@/services/audit-log-service";
import { assertS3Permission } from "@/services/authorization-service";
import { authenticateS3Request } from "@/lib/s3/auth";
import { toS3Error } from "@/lib/s3/errors";
import { buildS3ErrorXml, buildListBucketsXml } from "@/lib/s3/xml";

function xmlResponse(body: string, status = 200) {
  return new NextResponse(body, {
    status,
    headers: {
      "Content-Type": "application/xml",
    },
  });
}

export async function GET(request: Request) {
  try {
    const principal = await authenticateS3Request(request);
    await assertS3Permission(principal, {
      action: S3_ACTION_MAP.listBuckets,
      resource: GLOBAL_RESOURCE,
    });
    const buckets = await listBucketsForS3();

    await writeAuditLog({
      actorId: principal.actorId,
      actorType: principal.actorType,
      action: "s3.bucket.list",
      resourceType: "s3",
      resourceId: "/s3",
      metadata: {
        accessKey: principal.accessKey,
        method: "GET",
        statusCode: 200,
      },
    });

    return xmlResponse(buildListBucketsXml(buckets));
  } catch (error) {
    const s3Error = toS3Error(error);

    return xmlResponse(
      buildS3ErrorXml({
        code: s3Error.code,
        message: s3Error.message,
        resource: "/s3",
      }),
      s3Error.status
    );
  }
}
