import { AuditPage } from "@/features/audit/components/audit-page";
import { getCurrentDashboardUser } from "@/lib/auth/session";
import { PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { buildAuditLogsResource } from "@/lib/permissions/resource";
import { listAuditLogs } from "@/repositories/audit-log-repository";
import { assertDashboardPermission } from "@/services/authorization-service";

export default async function AuditLogsPage() {
  const actor = await getCurrentDashboardUser();

  if (!actor) {
    return <AuditPage logs={[]} pageError="Sesi user tidak ditemukan." />;
  }

  let logs: Awaited<ReturnType<typeof listAuditLogs>> = [];
  let pageError: string | undefined;

  try {
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.audit.list,
      resource: buildAuditLogsResource(),
    });

    logs = await listAuditLogs();
  } catch (error) {
    logs = [];
    pageError = error instanceof Error ? error.message : "Akses ke halaman audit ditolak.";
  }

  return <AuditPage logs={logs} pageError={pageError} />;
}
