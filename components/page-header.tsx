import { Badge } from "@/components/ui/badge";

export function PageHeader({
  title,
  description,
  eyebrow,
}: Readonly<{
  title: string;
  description: string;
  eyebrow?: string;
}>) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border bg-card/80 p-6 shadow-sm">
      {eyebrow ? (
        <div>
          <Badge variant="outline">{eyebrow}</Badge>
        </div>
      ) : null}
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="max-w-3xl text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
