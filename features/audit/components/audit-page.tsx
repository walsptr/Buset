import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AuditTable } from "@/features/audit/components/audit-table";

type AuditLogRow = {
  id: string;
  actorType: string;
  actorId: string | null;
  action: string;
  resourceType: string;
  resourceId: string;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
};

export function AuditPage({
  logs,
  pageError,
}: Readonly<{
  logs: AuditLogRow[];
  pageError?: string;
}>) {
  const actorTypes = new Set(logs.map((log) => log.actorType)).size;

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      {pageError ? (
        <div className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {pageError}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle>Total events loaded</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-3xl font-semibold">{logs.length}</p>
            <p className="text-sm text-muted-foreground">
              Halaman ini memuat event audit terbaru dari database.
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle>Actor coverage</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Badge>Actor types {actorTypes}</Badge>
            <Badge variant="outline">Newest first</Badge>
          </CardContent>
        </Card>
      </div>

      <AuditTable logs={logs} />
    </div>
  );
}
