import { BucketsPage } from "@/features/buckets/components/buckets-page";
import { isBucketsDialogType } from "@/features/buckets/components/buckets-dialog-state";
import { getCurrentDashboardUser } from "@/lib/auth/session";
import { GLOBAL_RESOURCE, PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { buildBucketResource } from "@/lib/permissions/resource";
import { getBucketById, getBucketDetailById, listBuckets } from "@/repositories/bucket-repository";
import { listObjectsByBucket } from "@/repositories/object-repository";
import { listVerifiedTelegramStorages } from "@/repositories/telegram-storage-repository";
import { assertDashboardPermission } from "@/services/authorization-service";

type SearchParams = Promise<{
  dialog?: string;
  id?: string;
  message?: string;
  error?: string;
  q?: string;
}>;

function getQueryValue(value?: string) {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

export default async function BucketExplorerPage({
  searchParams,
}: Readonly<{
  searchParams?: SearchParams;
}>) {
  const params = searchParams ? await searchParams : undefined;
  const rawDialog = getQueryValue(params?.dialog);
  const activeDialog = isBucketsDialogType(rawDialog) ? rawDialog : undefined;
  const requestedBucketId =
    activeDialog === "manage-objects" || activeDialog === "upload-object"
      ? getQueryValue(params?.id)
      : undefined;
  const editId = activeDialog === "edit" ? getQueryValue(params?.id) : undefined;
  const message = getQueryValue(params?.message);
  const error = getQueryValue(params?.error);
  const query = getQueryValue(params?.q);
  const actor = await getCurrentDashboardUser();

  if (!actor) {
    return (
      <BucketsPage
        buckets={[]}
        storages={[]}
        objects={[]}
        pageError="Sesi user tidak ditemukan."
      />
    );
  }

  let buckets: Awaited<ReturnType<typeof listBuckets>> = [];
  let storages: Awaited<ReturnType<typeof listVerifiedTelegramStorages>> = [];
  let editingBucket: Awaited<ReturnType<typeof getBucketById>> | null = null;
  let selectedBucket: Awaited<ReturnType<typeof getBucketDetailById>> | null = null;
  let objects: Awaited<ReturnType<typeof listObjectsByBucket>> = [];
  let pageError: string | undefined;

  try {
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.bucket.list,
      resource: GLOBAL_RESOURCE,
    });
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.storage.list,
      resource: GLOBAL_RESOURCE,
    });
    [buckets, storages, editingBucket] = await Promise.all([
      listBuckets(),
      listVerifiedTelegramStorages(),
      editId ? getBucketById(editId) : Promise.resolve(null),
    ]);

    const selectedBucketId =
      requestedBucketId && buckets.some((bucket) => bucket.id === requestedBucketId)
        ? requestedBucketId
        : buckets[0]?.id;
    selectedBucket = selectedBucketId ? await getBucketDetailById(selectedBucketId) : null;

    if (selectedBucket) {
      await assertDashboardPermission(actor, {
        action: PERMISSION_ACTIONS.object.list,
        resource: buildBucketResource(selectedBucket.name),
      });
    }

    objects =
      selectedBucketId && selectedBucket ? await listObjectsByBucket(selectedBucketId, query) : [];
  } catch (caughtError) {
    buckets = [];
    storages = [];
    editingBucket = null;
    selectedBucket = null;
    objects = [];
    pageError =
      caughtError instanceof Error ? caughtError.message : "Akses ke halaman buckets ditolak.";
  }

  return (
    <BucketsPage
      buckets={buckets}
      storages={storages.map((storage) => ({
        id: storage.id,
        name: storage.name,
        title: storage.title,
      }))}
      activeDialog={activeDialog}
      editingBucket={
        editingBucket
          ? {
              id: editingBucket.id,
              name: editingBucket.name,
              description: editingBucket.description,
              defaultStorageId: editingBucket.defaultStorageId,
            }
          : undefined
      }
      selectedBucket={
        selectedBucket
          ? {
              id: selectedBucket.id,
              name: selectedBucket.name,
              defaultStorageName: selectedBucket.defaultStorageName,
            }
          : undefined
      }
      objects={objects}
      message={message}
      error={error}
      pageError={editId && !editingBucket ? "Bucket yang ingin diedit tidak ditemukan." : pageError}
      query={query}
    />
  );
}
