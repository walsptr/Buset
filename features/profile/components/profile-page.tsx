import { changeCurrentPasswordAction, updateCurrentProfileAction } from "@/app/(dashboard)/settings/profile/actions";
import { FlashToast } from "@/components/flash-toast";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ProfileUser = {
  authProvider: "local" | "supabase";
  email: string;
  username: string;
  fullName: string | null;
};

export function ProfilePage({
  user,
  message,
  error,
  pageError,
}: Readonly<{
  user?: ProfileUser;
  message?: string;
  error?: string;
  pageError?: string;
}>) {
  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <FlashToast message={message} error={error} />

      {pageError ? (
        <div className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {pageError}
        </div>
      ) : null}

      {user ? (
        <>
          <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Profile</CardTitle>
                <CardDescription>
                  Perbarui nama dan username untuk akun dashboard yang sedang aktif.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form action={updateCurrentProfileAction} className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="fullName">Nama</Label>
                    <Input
                      id="fullName"
                      name="fullName"
                      defaultValue={user.fullName ?? ""}
                      placeholder="Nama lengkap"
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      name="username"
                      defaultValue={user.username}
                      placeholder="username"
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" value={user.email} readOnly disabled />
                    <p className="text-xs text-muted-foreground">
                      Email saat ini bersifat read-only pada halaman profile.
                    </p>
                  </div>
                  <Button type="submit">Simpan perubahan profile</Button>
                </form>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Password</CardTitle>
                <CardDescription>
                  {user.authProvider === "local"
                    ? "Ubah password akun local dengan verifikasi password saat ini."
                    : "Password untuk akun ini dikelola oleh provider autentikasi eksternal."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {user.authProvider === "local" ? (
                  <form action={changeCurrentPasswordAction} className="grid gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="currentPassword">Password saat ini</Label>
                      <Input
                        id="currentPassword"
                        name="currentPassword"
                        type="password"
                        placeholder="********"
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="newPassword">Password baru</Label>
                      <Input
                        id="newPassword"
                        name="newPassword"
                        type="password"
                        placeholder="********"
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="confirmPassword">Konfirmasi password baru</Label>
                      <Input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        placeholder="********"
                        required
                      />
                    </div>
                    <Button type="submit" variant="outline">
                      Ubah password
                    </Button>
                  </form>
                ) : (
                  <div className="rounded-2xl border bg-muted/30 p-4 text-sm text-muted-foreground">
                    Password akun ini dikelola oleh provider{" "}
                    <span className="font-medium">{user.authProvider}</span>. Gunakan flow
                    pengelolaan password dari provider tersebut bila diperlukan.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <section id="api-credentials" className="scroll-mt-24">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>API Credentials</CardTitle>
                <CardDescription>
                  Shortcut ke area pengelolaan API key dan service account untuk akses programmatic.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Kelola access key dan secret key</p>
                  <p className="text-sm text-muted-foreground">
                    Area ini membuka halaman API Keys yang dipakai service account untuk akses S3 API.
                  </p>
                </div>
                <Link
                  href="/settings/api-keys"
                  className={buttonVariants({ variant: "outline" })}
                >
                  Buka API Keys
                </Link>
              </CardContent>
            </Card>
          </section>
        </>
      ) : (
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle>Profile tidak tersedia</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Data user aktif tidak dapat dimuat saat ini.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
