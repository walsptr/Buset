import { PERMISSION_ACTIONS } from "@/lib/permissions/constants";

export const DASHBOARD_ACTION_MAP = {
  bucket: PERMISSION_ACTIONS.bucket,
  object: PERMISSION_ACTIONS.object,
  bot: PERMISSION_ACTIONS.bot,
  storage: PERMISSION_ACTIONS.storage,
  user: PERMISSION_ACTIONS.user,
  group: PERMISSION_ACTIONS.group,
  policy: PERMISSION_ACTIONS.policy,
  serviceAccount: PERMISSION_ACTIONS.serviceAccount,
  apiKey: PERMISSION_ACTIONS.apiKey,
} as const;

export const S3_ACTION_MAP = {
  listBuckets: PERMISSION_ACTIONS.bucket.list,
  createBucket: PERMISSION_ACTIONS.bucket.create,
  deleteBucket: PERMISSION_ACTIONS.bucket.delete,
  headBucket: PERMISSION_ACTIONS.bucket.head,
  listObjects: PERMISSION_ACTIONS.object.list,
  putObject: PERMISSION_ACTIONS.object.put,
  getObject: PERMISSION_ACTIONS.object.get,
  headObject: PERMISSION_ACTIONS.object.get,
  deleteObject: PERMISSION_ACTIONS.object.delete,
} as const;
