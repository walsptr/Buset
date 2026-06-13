"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getCurrentDashboardUser } from "@/lib/auth/session";
import { GLOBAL_RESOURCE, PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { buildBucketResource, buildObjectResource } from "@/lib/permissions/resource";
import {
  createBucketSchema,
  deleteObjectSchema,
  updateBucketSchema,
  uploadObjectSchema,
} from "@/lib/storage/validators";
import { getBucketById } from "@/repositories/bucket-repository";
import { getObjectDownloadRecord } from "@/repositories/object-repository";
import { assertDashboardPermission } from "@/services/authorization-service";
import {
  createBucketService,
  deleteBucketService,
  updateBucketService,
} from "@/services/bucket-service";
import {
  deleteObjectService,
  uploadObjectService,
} from "@/services/object-service";

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function getFile(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof File !== "undefined" && value instanceof File ? value : null;
}

function buildRedirect(path: string, params: Record<string, string | undefined>) {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value) {
      searchParams.set(key, value);
    }
  }

  const query = searchParams.toString();
  return query ? `${path}?${query}` : path;
}

async function requireActor() {
  const actor = await getCurrentDashboardUser();

  if (!actor) {
    throw new Error("Sesi user tidak ditemukan.");
  }

  return actor;
}

function revalidateBucketScreens() {
  revalidatePath("/buckets");
  revalidatePath("/dashboard");
}

export async function createBucketAction(formData: FormData) {
  const parsed = createBucketSchema.safeParse({
    name: getString(formData, "name"),
    description: getString(formData, "description"),
    defaultStorageId: getString(formData, "defaultStorageId"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/buckets", {
        error: parsed.error.issues[0]?.message ?? "Input bucket tidak valid.",
      })
    );
  }

  let bucketId: string;

  try {
    const actor = await requireActor();
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.bucket.create,
      resource: GLOBAL_RESOURCE,
    });
    const bucket = await createBucketService(actor, parsed.data);
    bucketId = bucket.id;
  } catch (error) {
    redirect(
      buildRedirect("/buckets", {
        error: error instanceof Error ? error.message : "Bucket gagal dibuat.",
      })
    );
  }

  revalidateBucketScreens();
  redirect(
    buildRedirect("/buckets", {
      bucket: bucketId,
      message: "Bucket berhasil dibuat.",
    })
  );
}

export async function updateBucketAction(formData: FormData) {
  const parsed = updateBucketSchema.safeParse({
    id: getString(formData, "id"),
    name: getString(formData, "name"),
    description: getString(formData, "description"),
    defaultStorageId: getString(formData, "defaultStorageId"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/buckets", {
        dialog: "edit",
        id: getString(formData, "id"),
        error: parsed.error.issues[0]?.message ?? "Input update bucket tidak valid.",
      })
    );
  }

  let bucketId: string;

  try {
    const actor = await requireActor();
    const existingBucket = await getBucketById(parsed.data.id);

    if (!existingBucket) {
      throw new Error("Bucket tidak ditemukan.");
    }

    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.bucket.update,
      resource: buildBucketResource(existingBucket.name),
    });
    const bucket = await updateBucketService(actor, parsed.data);
    bucketId = bucket.id;
  } catch (error) {
    redirect(
      buildRedirect("/buckets", {
        dialog: "edit",
        id: parsed.data.id,
        error: error instanceof Error ? error.message : "Bucket gagal diperbarui.",
      })
    );
  }

  revalidateBucketScreens();
  redirect(
    buildRedirect("/buckets", {
      bucket: bucketId,
      message: "Bucket berhasil diperbarui.",
    })
  );
}

export async function deleteBucketAction(formData: FormData) {
  const id = getString(formData, "id");

  try {
    const actor = await requireActor();
    const bucket = await getBucketById(id);

    if (!bucket) {
      throw new Error("Bucket tidak ditemukan.");
    }

    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.bucket.delete,
      resource: buildBucketResource(bucket.name),
    });
    await deleteBucketService(actor, id);
  } catch (error) {
    redirect(
      buildRedirect("/buckets", {
        error: error instanceof Error ? error.message : "Bucket gagal dihapus.",
      })
    );
  }

  revalidateBucketScreens();
  redirect(buildRedirect("/buckets", { message: "Bucket berhasil dihapus." }));
}

export async function uploadObjectAction(formData: FormData) {
  const parsed = uploadObjectSchema.safeParse({
    bucketId: getString(formData, "bucketId"),
    objectKey: getString(formData, "objectKey"),
    file: getFile(formData, "file"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/buckets", {
        dialog: getString(formData, "dialog") || "manage-objects",
        id: getString(formData, "bucketId"),
        error: parsed.error.issues[0]?.message ?? "Input upload object tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    const bucket = await getBucketById(parsed.data.bucketId);

    if (!bucket) {
      throw new Error("Bucket tidak ditemukan.");
    }

    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.object.put,
      resource: buildObjectResource(bucket.name, parsed.data.objectKey),
    });
    await uploadObjectService(actor, parsed.data);
  } catch (error) {
    redirect(
      buildRedirect("/buckets", {
        dialog: getString(formData, "dialog") || "manage-objects",
        id: parsed.data.bucketId,
        error: error instanceof Error ? error.message : "Upload object gagal.",
      })
    );
  }

  revalidateBucketScreens();
  redirect(
    buildRedirect("/buckets", {
      dialog: getString(formData, "dialog") || "manage-objects",
      id: parsed.data.bucketId,
      message: "Object berhasil diupload.",
    })
  );
}

export async function deleteObjectAction(formData: FormData) {
  const parsed = deleteObjectSchema.safeParse({
    id: getString(formData, "id"),
    bucketId: getString(formData, "bucketId"),
  });

  if (!parsed.success) {
    redirect(
      buildRedirect("/buckets", {
        dialog: getString(formData, "dialog") || "manage-objects",
        id: getString(formData, "bucketId"),
        error: parsed.error.issues[0]?.message ?? "Object tidak valid.",
      })
    );
  }

  try {
    const actor = await requireActor();
    const record = await getObjectDownloadRecord(parsed.data.id);

    if (!record) {
      throw new Error("Object tidak ditemukan.");
    }

    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.object.delete,
      resource: buildObjectResource(record.bucketName, record.objectKey),
    });
    await deleteObjectService(actor, parsed.data.id);
  } catch (error) {
    redirect(
      buildRedirect("/buckets", {
        dialog: getString(formData, "dialog") || "manage-objects",
        id: parsed.data.bucketId,
        error: error instanceof Error ? error.message : "Object gagal dihapus.",
      })
    );
  }

  revalidateBucketScreens();
  redirect(
    buildRedirect("/buckets", {
      dialog: getString(formData, "dialog") || "manage-objects",
      id: parsed.data.bucketId,
      message: "Object berhasil dihapus.",
    })
  );
}

export async function downloadObjectAction(formData: FormData) {
  const id = getString(formData, "id");

  if (!id) {
    redirect(buildRedirect("/buckets", { error: "ID object tidak valid." }));
  }

  redirect(`/buckets/download/${id}`);
}
