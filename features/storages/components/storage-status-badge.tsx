import { Badge } from "@/components/ui/badge";

export function StorageStatusBadge({
  status,
}: Readonly<{
  status: string;
}>) {
  const variant =
    status === "verified" ? "default" : status === "error" ? "destructive" : "outline";

  return <Badge variant={variant}>{status}</Badge>;
}
