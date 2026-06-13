import { NextResponse } from "next/server";

import { S3_ACTION_MAP } from "@/lib/permissions/action-map";
import { buildBucketResource } from "@/lib/permissions/resource";
import { getBucketByName } from "@/repositories/bucket-repository";
import { writeAuditLog } from "@/services/audit-log-service";
import { assertS3Permission } from "@/services/authorization-service";
import { authenticateS3Request } from "@/lib/s3/auth";
import { S3Error, toS3Error } from "@/lib/s3/errors";
import { parseListObjectsV2Params, encodeContinuationToken } from "@/lib/s3/list-objects-v2";
import { buildS3ErrorXml, buildListObjectsV2Xml } from "@/lib/s3/xml";
import { createBucketService, deleteBucketService } from "@/services/bucket-service";
import { listObjectsV2Service } from "@/services/object-service";

function xmlResponse(body: string, status = 200) {
  return new NextResponse(body, {
    status,
    headers: {
      "Content-Type": "application/xml",
    },
  });
}

async function requireBucketByName(name: string) {
  const bucket = await getBucketByName(name);

  if (!bucket) {
    throw new S3Error("NoSuchBucket", "Bucket yang diminta tidak ditemukan.");
  }

  return bucket;
}

export async function PUT(
  request: Request,
  context: {
    params: Promise<{
      bucket: string;
    }>;
  }
) {
  const { bucket } = await context.params;

  try {
    const principal = await authenticateS3Request(request);
    await assertS3Permission(principal, {
      action: S3_ACTION_MAP.createBucket,
      resource: buildBucketResource(bucket),
    });
    await createBucketService(
      {
        id: principal.actorId,
        actorType: principal.actorType,
      },
      {
        name: bucket,
      }
    );

    await writeAuditLog({
      actorId: principal.actorId,
      actorType: principal.actorType,
      action: "s3.bucket.create",
      resourceType: "bucket",
      resourceId: bucket,
      metadata: {
        accessKey: principal.accessKey,
        method: "PUT",
        bucket,
        statusCode: 200,
      },
    });

    return new NextResponse(null, { status: 200 });
  } catch (error) {
    const s3Error = toS3Error(error);

    return xmlResponse(
      buildS3ErrorXml({
        code: s3Error.code,
        message: s3Error.message,
        resource: `/s3/${bucket}`,
      }),
      s3Error.status
    );
  }
}

export async function GET(
  request: Request,
  context: {
    params: Promise<{
      bucket: string;
    }>;
  }
) {
  const { bucket: bucketName } = await context.params;

  try {
    const principal = await authenticateS3Request(request);
    await requireBucketByName(bucketName);
    await assertS3Permission(principal, {
      action: S3_ACTION_MAP.listObjects,
      resource: buildBucketResource(bucketName),
    });
    const params = parseListObjectsV2Params(request);
    const result = await listObjectsV2Service(
      {
        id: principal.actorId,
        actorType: principal.actorType,
        accessKey: principal.accessKey,
      },
      {
        bucketName,
        prefix: params.prefix,
        continuationToken: params.continuationToken,
        startAfter: params.startAfter,
        maxKeys: params.maxKeys,
      }
    );

    return xmlResponse(
      buildListObjectsV2Xml({
        bucketName,
        prefix: params.prefix,
        continuationToken: params.rawContinuationToken,
        nextContinuationToken: result.nextContinuationCursor
          ? encodeContinuationToken(result.nextContinuationCursor)
          : undefined,
        startAfter: params.startAfter,
        maxKeys: params.maxKeys,
        keyCount: result.items.length,
        isTruncated: result.isTruncated,
        contents: result.items.map((item) => ({
          key: item.objectKey,
          etag: item.etag,
          size: item.fileSize,
          lastModified: item.createdAt,
        })),
      })
    );
  } catch (error) {
    const s3Error = toS3Error(error);

    return xmlResponse(
      buildS3ErrorXml({
        code: s3Error.code,
        message: s3Error.message,
        resource: `/s3/${bucketName}`,
      }),
      s3Error.status
    );
  }
}

export async function DELETE(
  request: Request,
  context: {
    params: Promise<{
      bucket: string;
    }>;
  }
) {
  const { bucket: bucketName } = await context.params;

  try {
    const principal = await authenticateS3Request(request);
    const bucket = await requireBucketByName(bucketName);
    await assertS3Permission(principal, {
      action: S3_ACTION_MAP.deleteBucket,
      resource: buildBucketResource(bucket.name),
    });
    await deleteBucketService(
      {
        id: principal.actorId,
        actorType: principal.actorType,
      },
      bucket.id
    );

    await writeAuditLog({
      actorId: principal.actorId,
      actorType: principal.actorType,
      action: "s3.bucket.delete",
      resourceType: "bucket",
      resourceId: bucket.id,
      metadata: {
        accessKey: principal.accessKey,
        method: "DELETE",
        bucket: bucket.name,
        statusCode: 204,
      },
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    const s3Error = toS3Error(error);

    return xmlResponse(
      buildS3ErrorXml({
        code: s3Error.code,
        message: s3Error.message,
        resource: `/s3/${bucketName}`,
      }),
      s3Error.status
    );
  }
}

export async function HEAD(
  request: Request,
  context: {
    params: Promise<{
      bucket: string;
    }>;
  }
) {
  const { bucket: bucketName } = await context.params;

  try {
    const principal = await authenticateS3Request(request);
    const bucket = await requireBucketByName(bucketName);
    await assertS3Permission(principal, {
      action: S3_ACTION_MAP.headBucket,
      resource: buildBucketResource(bucket.name),
    });

    await writeAuditLog({
      actorId: principal.actorId,
      actorType: principal.actorType,
      action: "s3.bucket.head",
      resourceType: "bucket",
      resourceId: bucket.id,
      metadata: {
        accessKey: principal.accessKey,
        method: "HEAD",
        bucket: bucket.name,
        statusCode: 200,
      },
    });

    return new NextResponse(null, { status: 200 });
  } catch (error) {
    const s3Error = toS3Error(error);
    return new NextResponse(null, { status: s3Error.status });
  }
}
