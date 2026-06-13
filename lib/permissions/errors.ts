export class AuthorizationError extends Error {
  action: string;
  resource: string;

  constructor(action: string, resource: string, message?: string) {
    super(message ?? `Akses ditolak untuk aksi ${action} pada resource ${resource}.`);
    this.action = action;
    this.resource = resource;
  }
}
