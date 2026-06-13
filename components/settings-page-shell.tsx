import { FeaturePlaceholder } from "@/components/feature-placeholder";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function SettingsPageShell({
  title,
  description,
  points,
}: Readonly<{
  title: string;
  description: string;
  points: string[];
}>) {
  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <PageHeader title={title} description={description} eyebrow="Settings" />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
        <FeaturePlaceholder
          title={`${title} workspace`}
          description={`Kerangka UI untuk ${title.toLowerCase()} sudah tersedia dan siap dihubungkan ke service layer.`}
          points={points}
        />
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle>Next integration step</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>Hubungkan form, tabel, dan CTA ke server actions atau route handlers Next.js.</p>
            <p>Sinkronkan state layar ini ke PostgreSQL melalui repository dan service layer yang direncanakan di AGENTS.</p>
            <p>Tambahkan audit trail untuk setiap perubahan begitu backend tersedia.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
