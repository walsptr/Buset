import Link from "next/link";

import { getCurrentDashboardUser } from "@/lib/auth/session";
import { settingsNavigationSections } from "@/lib/navigation";
import { canPrincipalPerform } from "@/services/authorization-service";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

async function getAccessibleSections(actor: NonNullable<Awaited<ReturnType<typeof getCurrentDashboardUser>>>) {
  const sections = await Promise.all(
    settingsNavigationSections.map(async (section) => {
      const items = await Promise.all(
        section.items.map(async (item) => {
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

      const accessibleItems = items.filter((item) => item !== null);

      if (accessibleItems.length === 0) {
        return null;
      }

      return {
        ...section,
        items: accessibleItems,
      };
    })
  );

  return sections.filter((section) => section !== null);
}

export default async function SettingsIndexPage() {
  const actor = await getCurrentDashboardUser();

  if (!actor) {
    return (
      <div className="flex flex-col gap-6 p-4 lg:p-6">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle>Akses settings tidak tersedia</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-destructive">
            Sesi user tidak ditemukan.
          </CardContent>
        </Card>
      </div>
    );
  }

  const accessibleSections = await getAccessibleSections(actor);

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      {accessibleSections.length === 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Card className="rounded-2xl shadow-sm md:col-span-2 xl:col-span-3">
            <CardHeader>
              <CardTitle>Belum ada area yang dapat diakses</CardTitle>
              <CardDescription>
                Policy actor saat ini belum memberikan izin list ke workspace settings mana pun.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Tambahkan permission yang sesuai atau gunakan akun bootstrap admin.
            </CardContent>
          </Card>
        </div>
      ) : (
        accessibleSections.map((section) => (
          <section key={section.id} className="flex flex-col gap-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">{section.title}</h2>
              <p className="text-sm text-muted-foreground">
                Shortcut untuk area {section.title.toLowerCase()} yang sudah diizinkan policy.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {section.items.map((item) => {
                const Icon = item.icon;

                return (
                  <Link key={item.href} href={item.href}>
                    <Card className="h-full rounded-2xl shadow-sm transition-colors hover:bg-muted/40">
                      <CardHeader>
                        <div className="mb-3 w-fit rounded-xl bg-primary/10 p-2 text-primary">
                          <Icon className="size-5" />
                        </div>
                        <CardTitle>{item.title}</CardTitle>
                        <CardDescription>
                          {item.description ??
                            `Buka halaman yang sudah diizinkan policy untuk ${item.title.toLowerCase()}.`}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="text-sm text-muted-foreground">
                        Area ini hanya tampil bila actor memiliki permission yang sesuai.
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
