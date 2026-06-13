import { createHash } from "node:crypto";

import { NextResponse } from "next/server";

import { S3_ACTION_MAP } from "@/lib/permissions/action-map";
import { buildObjectResource } from "@/lib/permissions/resource";
import { authenticateS3Request } from "@/lib/s3/auth";
import { S3Error, toS3Error } from "@/lib/s3/errors";
import { buildObjectHeaders } from "@/lib/s3/object-response";
import { getObjectKeyFromSegments } from "@/lib/s3/request";
import { buildS3ErrorXml } from "@/lib/s3/xml";
import { assertS3Permission } from "@/services/authorization-service";
import {
  deleteObjectViaS3Service,
  getObjectViaS3Service,
  headObjectViaS3Service,
  putObjectViaS3Service,
} from "@/services/object-service";

function xmlResponse(body: string, status = 200) {
  return new NextResponse(body, {
    status,
    headers: {
      "Content-Type": "application/xml",
    },
  });
}

function getPayloadHash(buffer: Buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

function assertPayloadHashMatches(request: Request, payload: Buffer) {
  const expectedHash = request.headers.get("x-amz-content-sha256");

  if (!expectedHash || expectedHash === "UNSIGNED-PAYLOAD") {
    return;
  }

  if (getPayloadHash(payload) !== expectedHash) {
    throw new S3Error("SignatureDoesNotMatch", "Payload hash tidak cocok dengan x-amz-content-sha256.");
  }
}

function getRequestedFileName(objectKey: string) {
  const segments = objectKey.split("/");
  return segments[segments.length - 1] || "object.bin";
}

export async function PUT(
  request: Request,
  context: {
    params: Promise<{
      bucket: string;
      key: string[];
    }>;
  }
) {
  const { bucket, key } = await context.params;
  const objectKey = getObjectKeyFromSegments(key);

  try {
    const principal = await authenticateS3Request(request, {
      allowPresigned: true,
    });
    await assertS3Permission(principal, {
      action: S3_ACTION_MAP.putObject,
      resource: buildObjectResource(bucket, objectKey),
    });
    const payload = Buffer.from(await request.arrayBuffer());

    assertPayloadHashMatches(request, payload);

    const object = await putObjectViaS3Service(
      {
        id: principal.actorId,
        actorType: principal.actorType,
        accessKey: principal.accessKey,
      },
      {
        bucketName: bucket,
        objectKey,
        fileName: getRequestedFileName(objectKey),
        contentType: request.headers.get("content-type") ?? "application/octet-stream",
        payload,
      }
    );

    return new NextResponse(null, {
      status: 200,
      headers: {
        ETag: `"${object.etag}"`,
      },
    });
  } catch (error) {
    const s3Error = toS3Error(error);

    return xmlResponse(
      buildS3ErrorXml({
        code: s3Error.code,
        message: s3Error.message,
        resource: `/s3/${bucket}/${objectKey}`,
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
      key: string[];
    }>;
  }
) {
  const { bucket, key } = await context.params;
  const objectKey = getObjectKeyFromSegments(key);

  try {
    const principal = await authenticateS3Request(request, {
      allowPresigned: true,
    });
    await assertS3Permission(principal, {
      action: S3_ACTION_MAP.getObject,
      resource: buildObjectResource(bucket, objectKey),
    });
    const object = await getObjectViaS3Service(
      {
        id: principal.actorId,
        actorType: principal.actorType,
        accessKey: principal.accessKey,
      },
      {
        bucketName: bucket,
        objectKey,
      }
    );

    return new NextResponse(object.payload, {
      status: 200,
      headers: buildObjectHeaders({
        etag: object.etag,
        contentLength: object.fileSize,
        contentType: object.mimeType,
        lastModified: object.lastModified,
      }),
    });
  } catch (error) {
    const s3Error = toS3Error(error);

    return xmlResponse(
      buildS3ErrorXml({
        code: s3Error.code,
        message: s3Error.message,
        resource: `/s3/${bucket}/${objectKey}`,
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
      key: string[];
    }>;
  }
) {
  const { bucket, key } = await context.params;
  const objectKey = getObjectKeyFromSegments(key);

  try {
    const principal = await authenticateS3Request(request);
    await assertS3Permission(principal, {
      action: S3_ACTION_MAP.headObject,
      resource: buildObjectResource(bucket, objectKey),
    });
    const object = await headObjectViaS3Service(
      {
        id: principal.actorId,
        actorType: principal.actorType,
        accessKey: principal.accessKey,
      },
      {
        bucketName: bucket,
        objectKey,
      }
    );

    return new NextResponse(null, {
      status: 200,
      headers: buildObjectHeaders({
        etag: object.etag,
        contentLength: object.fileSize,
        contentType: object.mimeType,
        lastModified: object.createdAt,
      }),
    });
  } catch (error) {
    const s3Error = toS3Error(error);
    return new NextResponse(null, { status: s3Error.status });
  }
}

export async function DELETE(
  request: Request,
  context: {
    params: Promise<{
      bucket: string;
      key: string[];
    }>;
  }
) {
  const { bucket, key } = await context.params;
  const objectKey = getObjectKeyFromSegments(key);

  try {
    const principal = await authenticateS3Request(request);
    await assertS3Permission(principal, {
      action: S3_ACTION_MAP.deleteObject,
      resource: buildObjectResource(bucket, objectKey),
    });
    await deleteObjectViaS3Service(
      {
        id: principal.actorId,
        actorType: principal.actorType,
        accessKey: principal.accessKey,
      },
      {
        bucketName: bucket,
        objectKey,
      }
    );

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    const s3Error = toS3Error(error);

    return xmlResponse(
      buildS3ErrorXml({
        code: s3Error.code,
        message: s3Error.message,
        resource: `/s3/${bucket}/${objectKey}`,
      }),
      s3Error.status
    );
  }
}
