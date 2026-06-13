import { PERMISSION_ACTIONS } from "@/lib/permissions/constants";

export const ADMINISTRATOR_POLICY_NAME = "Administrator";

export const DEFAULT_POLICY_TEMPLATES = [
  {
    name: ADMINISTRATOR_POLICY_NAME,
    description: "Akses penuh untuk seluruh resource dashboard dan operasi object storage.",
    document: {
      statements: [
        {
          effect: "allow",
          actions: ["*"],
          resources: ["*"],
        },
      ],
    },
  },
  {
    name: "Read Only",
    description:
      "Akses baca dasar untuk dashboard, observability, bucket listing, dan object read/list.",
    document: {
      statements: [
        {
          effect: "allow",
          actions: [
            PERMISSION_ACTIONS.bucket.list,
            PERMISSION_ACTIONS.bucket.head,
            PERMISSION_ACTIONS.object.list,
            PERMISSION_ACTIONS.object.get,
            PERMISSION_ACTIONS.bot.list,
            PERMISSION_ACTIONS.storage.list,
            PERMISSION_ACTIONS.user.list,
            PERMISSION_ACTIONS.group.list,
            PERMISSION_ACTIONS.policy.list,
            PERMISSION_ACTIONS.serviceAccount.list,
            PERMISSION_ACTIONS.apiKey.list,
          ],
          resources: ["*"],
        },
        {
          effect: "allow",
          actions: [PERMISSION_ACTIONS.audit.list],
          resources: ["audit:logs"],
        },
      ],
    },
  },
  {
    name: "S3 RW",
    description:
      "Akses operasional object storage dan programmatic access dasar untuk bucket, object, service account, dan API key.",
    document: {
      statements: [
        {
          effect: "allow",
          actions: [
            PERMISSION_ACTIONS.bucket.list,
            PERMISSION_ACTIONS.bucket.create,
            PERMISSION_ACTIONS.bucket.update,
            PERMISSION_ACTIONS.bucket.delete,
            PERMISSION_ACTIONS.bucket.head,
            PERMISSION_ACTIONS.object.list,
            PERMISSION_ACTIONS.object.get,
            PERMISSION_ACTIONS.object.put,
            PERMISSION_ACTIONS.object.delete,
            PERMISSION_ACTIONS.serviceAccount.list,
            PERMISSION_ACTIONS.serviceAccount.create,
            PERMISSION_ACTIONS.serviceAccount.update,
            PERMISSION_ACTIONS.serviceAccount.delete,
            PERMISSION_ACTIONS.apiKey.list,
            PERMISSION_ACTIONS.apiKey.create,
            PERMISSION_ACTIONS.apiKey.update,
            PERMISSION_ACTIONS.apiKey.delete,
          ],
          resources: ["*"],
        },
      ],
    },
  },
] as const;
