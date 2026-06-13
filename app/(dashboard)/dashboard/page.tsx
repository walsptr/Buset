import { ArrowUpRightIcon } from "lucide-react";
import Link from "next/link";

import type { DashboardUser } from "@/lib/auth/types";
import { getCurrentDashboardUser } from "@/lib/auth/session";
import { recentEvents } from "@/lib/mock-data";
import { settingsShortcutItems } from "@/lib/navigation";
import { GLOBAL_RESOURCE, PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { getStorageActivityTimeline } from "@/repositories/audit-log-repository";
import { countBuckets } from "@/repositories/bucket-repository";
import { countObjects, sumEncryptedObjectSize } from "@/repositories/object-repository";
import { countTelegramBotsByStatus } from "@/repositories/telegram-bot-repository";
import { countTelegramStoragesByStatus } from "@/repositories/telegram-storage-repository";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BotIcon,
  DatabaseZapIcon,
  FolderGit2Icon,
  HardDriveDownloadIcon,
  ShieldCheckIcon,
} from "lucide-react";
import {
  assertDashboardPermission,
  canPrincipalPerform,
} from "@/services/authorization-service";

function formatStorageSize(value: bigint) {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let size = Number(value);
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  return `${size.toFixed(size >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

const BIGINT_ZERO = BigInt(0);
const BIGINT_HUNDRED = BigInt(100);

async function getAccessibleSettingsShortcuts(actor: DashboardUser) {
  const items = await Promise.all(
    settingsShortcutItems.map(async (item) => {
      if (!item.permissionAction || !item.permissionResource) {
        return item;
      }

      const allowed = await canPrincipalPerform(actor, {
        action: item.permissionAction,
        resource: item.permissionResource,
      });

      return allowed ? item : null;
    })
  );

  return items.filter((item) => item !== null);
}

function DashboardErrorState({
  message,
}: Readonly<{
  message: string;
}>) {
  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <Card className="rounded-2xl shadow-sm">
        <CardHeader>
          <CardTitle>Akses dashboard ditolak</CardTitle>
          <CardDescription>
            Tambahkan policy yang sesuai atau gunakan akun bootstrap admin untuk membuka ringkasan ini.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-destructive">{message}</CardContent>
      </Card>
    </div>
  );
}

export default async function DashboardPage() {
  const actor = await getCurrentDashboardUser();

  if (!actor) {
    return <DashboardErrorState message="Sesi user tidak ditemukan." />;
  }

  try {
    await Promise.all([
      assertDashboardPermission(actor, {
        action: PERMISSION_ACTIONS.bucket.list,
        resource: GLOBAL_RESOURCE,
      }),
      assertDashboardPermission(actor, {
        action: PERMISSION_ACTIONS.object.list,
        resource: GLOBAL_RESOURCE,
      }),
      assertDashboardPermission(actor, {
        action: PERMISSION_ACTIONS.bot.list,
        resource: GLOBAL_RESOURCE,
      }),
      assertDashboardPermission(actor, {
        action: PERMISSION_ACTIONS.storage.list,
        resource: GLOBAL_RESOURCE,
      }),
    ]);
  } catch (error) {
    return (
      <DashboardErrorState
        message={error instanceof Error ? error.message : "Akses ke dashboard ditolak."}
      />
    );
  }

  const [
    totalBuckets,
    totalObjects,
    encryptedUsage,
    activeBots,
    activeStorages,
    storageActivity,
    accessibleSettingItems,
  ] = await Promise.all([
    countBuckets(),
    countObjects(),
    sumEncryptedObjectSize(),
    countTelegramBotsByStatus("active"),
    countTelegramStoragesByStatus("verified"),
    getStorageActivityTimeline(),
    getAccessibleSettingsShortcuts(actor),
  ]);

  const dashboardStats = [
    {
      title: "Total Buckets",
      value: totalBuckets.toString(),
      description: "Bucket aktif yang sudah siap dipakai explorer object dan upload dashboard.",
      trend: "Phase 4 live",
      icon: FolderGit2Icon,
    },
    {
      title: "Total Objects",
      value: totalObjects.toString(),
      description: "Metadata object terenkripsi yang saat ini tercatat di database Buset.",
      trend: "Real-time DB",
      icon: HardDriveDownloadIcon,
    },
    {
      title: "Storage Usage",
      value: formatStorageSize(encryptedUsage),
      description: "Akumulasi encrypted size object yang tersimpan melalui Telegram backend.",
      trend: "Encrypted payload",
      icon: DatabaseZapIcon,
    },
    {
      title: "Active Bots",
      value: activeBots.toString(),
      description: "Bot Telegram aktif yang siap melayani upload, download, dan verification.",
      trend: "Phase 3 connected",
      icon: BotIcon,
    },
    {
      title: "Active Storages",
      value: activeStorages.toString(),
      description: "Storage Telegram berstatus verified yang dapat dipakai sebagai backend bucket.",
      trend: "Ready for buckets",
      icon: ShieldCheckIcon,
    },
  ];
  const maxStorageActivityUsage = storageActivity.reduce(
    (max, row) => (row.usageBytes > max ? row.usageBytes : max),
    BIGINT_ZERO
  );

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {dashboardStats.map((item) => (
          <StatCard key={item.title} {...item} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle>Storage activity</CardTitle>
            <CardDescription>
              Snapshot penggunaan storage terenkripsi dan laju upload object
              selama 7 hari terakhir.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Hari</TableHead>
                  <TableHead>Storage usage</TableHead>
                  <TableHead className="text-right">Uploads</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {storageActivity.map((row) => (
                  <TableRow key={row.label}>
                    <TableCell className="font-medium">{row.label}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-2 flex-1 rounded-full bg-muted">
                          <div
                            className="h-2 rounded-full bg-primary"
                            style={{
                              width:
                                maxStorageActivityUsage > BIGINT_ZERO
                                  ? `${Math.max(
                                      Number(
                                        (row.usageBytes * BIGINT_HUNDRED) /
                                          maxStorageActivityUsage
                                      ),
                                      2
                                    )}%`
                                  : "0%",
                            }}
                          />
                        </div>
                        <span className="w-20 text-xs text-muted-foreground">
                          {formatStorageSize(row.usageBytes)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{row.uploads}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle>What ships in this scaffold</CardTitle>
            <CardDescription>
              Item prioritas yang sudah diturunkan dari requirement project ke
              frontend shell.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {recentEvents.map((event) => (
              <div
                key={event.title}
                className="rounded-xl border bg-muted/30 px-4 py-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-medium">{event.title}</h3>
                  <Badge variant="outline">Ready</Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {event.description}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle>Quick links</CardTitle>
            <CardDescription>
              Akses cepat ke menu penting pada sidebar sesuai ruang lingkup MVP.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {accessibleSettingItems.length === 0 ? (
              <div className="rounded-xl border bg-muted/20 px-4 py-3 text-sm text-muted-foreground md:col-span-2">
                Tidak ada shortcut settings yang dapat diakses oleh policy actor saat ini.
              </div>
            ) : (
              accessibleSettingItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between rounded-xl border px-4 py-3 transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-primary/10 p-2 text-primary">
                      <Icon className="size-4" />
                    </div>
                    <div>
                      <p className="font-medium">{item.title}</p>
                      <p className="text-xs text-muted-foreground">
                        Scaffold route siap dikembangkan
                      </p>
                    </div>
                  </div>
                  <ArrowUpRightIcon className="size-4 text-muted-foreground" />
                </Link>
              );
              })
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle>Architecture fit</CardTitle>
            <CardDescription>
              Frontend ini mengikuti prinsip project yang sudah tertulis di
              requirement.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {[
              "S3 first: dashboard diposisikan sebagai management UI, bukan pusat business logic.",
              "Telegram agnostic core: wording UI menjaga driver tetap dapat diganti.",
              "Encryption first: bucket dan object selalu ditampilkan sebagai encrypted flow.",
              "Server components first: halaman route memakai App Router dan layout terpusat.",
            ].map((item) => (
              <div key={item} className="rounded-xl border bg-muted/20 px-4 py-3 text-sm text-muted-foreground">
                {item}
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
