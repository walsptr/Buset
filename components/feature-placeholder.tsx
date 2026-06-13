import { ArrowRightIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function FeaturePlaceholder({
  title,
  description,
  points,
  status = "Ready for backend integration",
}: Readonly<{
  title: string;
  description: string;
  points: string[];
  status?: string;
}>) {
  return (
    <Card className="rounded-2xl shadow-sm">
      <CardHeader className="gap-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription className="mt-1">{description}</CardDescription>
          </div>
          <Badge variant="outline">{status}</Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {points.map((point) => (
          <div
            key={point}
            className="flex items-start gap-3 rounded-xl border bg-muted/35 px-4 py-3 text-sm"
          >
            <ArrowRightIcon className="mt-0.5 size-4 text-primary" />
            <p className="text-muted-foreground">{point}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
