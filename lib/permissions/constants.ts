export const PERMISSION_ACTIONS = {
  bucket: {
    list: "bucket:list",
    create: "bucket:create",
    update: "bucket:update",
    delete: "bucket:delete",
    head: "bucket:head",
  },
  object: {
    list: "object:list",
    get: "object:get",
    put: "object:put",
    delete: "object:delete",
  },
  bot: {
    list: "bot:list",
    create: "bot:create",
    update: "bot:update",
    delete: "bot:delete",
    verify: "bot:verify",
  },
  storage: {
    list: "storage:list",
    create: "storage:create",
    update: "storage:update",
    delete: "storage:delete",
    verify: "storage:verify",
  },
  user: {
    list: "user:list",
    create: "user:create",
    update: "user:update",
    delete: "user:delete",
  },
  group: {
    list: "group:list",
    create: "group:create",
    update: "group:update",
    delete: "group:delete",
  },
  policy: {
    list: "policy:list",
    create: "policy:create",
    update: "policy:update",
    delete: "policy:delete",
  },
  audit: {
    list: "audit:list",
  },
  serviceAccount: {
    list: "service-account:list",
    create: "service-account:create",
    update: "service-account:update",
    delete: "service-account:delete",
  },
  apiKey: {
    list: "api-key:list",
    create: "api-key:create",
    update: "api-key:update",
    delete: "api-key:delete",
  },
} as const;

export const GLOBAL_RESOURCE = "*";
