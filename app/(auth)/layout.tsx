import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRightIcon, ShieldCheckIcon } from "lucide-react";
import { redirect } from "next/navigation";

import { getCurrentSession } from "@/lib/auth/session";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AuthLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const session = await getCurrentSession();

  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="grid min-h-screen bg-muted/30 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="hidden flex-col justify-between border-r bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.08),_transparent_35%),linear-gradient(180deg,rgba(255,255,255,0.08),transparent)] p-10 lg:flex">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-2 text-primary">
            <ShieldCheckIcon className="size-5" />
          </div>
          <div>
            <p className="font-semibold">Buset</p>
            <p className="text-sm text-muted-foreground">Bucket S3 Telegram</p>
          </div>
        </div>

        <div className="max-w-lg space-y-5">
          <Badge variant="outline">Secure By Default</Badge>
          <h1 className="text-4xl font-semibold tracking-tight">
            Dashboard object storage yang membungkus Telegram menjadi backend
            S3 compatible.
          </h1>
          <p className="text-base text-muted-foreground">
            Shell auth ini mendukung local auth sebagai jalur utama, Supabase
            sebagai provider opsional, service accounts, policy-based access,
            dan audit trail yang ada di requirement.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ArrowRightIcon className="size-4" />
          <span>Self hosted, extensible driver, encryption-first.</span>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-md">
          {children}
          <div className="mt-6 text-center text-sm text-muted-foreground">
          </div>
        </div>
      </div>
    </div>
  );
}
