import { Badge } from "@/components/ui/badge";

export function BotStatusBadge({
  status,
}: Readonly<{
  status: string;
}>) {
  const variant =
    status === "active" ? "default" : status === "error" ? "destructive" : "outline";

  return <Badge variant={variant}>{status}</Badge>;
}
