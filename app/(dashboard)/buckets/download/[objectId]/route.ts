import { NextResponse } from "next/server";

import { getCurrentDashboardUser } from "@/lib/auth/session";
import { PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { buildObjectResource } from "@/lib/permissions/resource";
import { getObjectDownloadRecord } from "@/repositories/object-repository";
import { assertDashboardPermission } from "@/services/authorization-service";
import { downloadObjectService } from "@/services/object-service";

function buildContentDisposition(fileName: string) {
  const escaped = fileName.replace(/"/g, "");
  return `attachment; filename="${escaped}"`;
}

export async function GET(
  request: Request,
  context: {
    params: Promise<{
      objectId: string;
    }>;
  }
) {
  const actor = await getCurrentDashboardUser();

  if (!actor) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    const { objectId } = await context.params;
    const record = await getObjectDownloadRecord(objectId);

    if (!record) {
      throw new Error("Object tidak ditemukan.");
    }

    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.object.get,
      resource: buildObjectResource(record.bucketName, record.objectKey),
    });
    const object = await downloadObjectService(actor, objectId);

    return new NextResponse(object.payload, {
      status: 200,
      headers: {
        "Content-Type": object.mimeType,
        "Content-Length": object.payload.byteLength.toString(),
        "Content-Disposition": buildContentDisposition(object.fileName),
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Object gagal diunduh dari Telegram.";

    return NextResponse.json(
      {
        error: message,
      },
      {
        status: 400,
      }
    );
  }
}
