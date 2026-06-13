"use client";

import { LoaderCircleIcon, LockKeyholeIcon } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { loginAction, registerAction } from "@/app/(auth)/actions";
import type { AuthActionState } from "@/lib/auth/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: AuthActionState = {
  status: "idle",
};

export function AuthForm({
  mode,
  supabaseEnabled = false,
}: Readonly<{
  mode: "login" | "register";
  supabaseEnabled?: boolean;
}>) {
  return mode === "register" ? (
    <RegisterForm supabaseEnabled={supabaseEnabled} />
  ) : (
    <LoginForm supabaseEnabled={supabaseEnabled} />
  );
}

function LoginForm({
  supabaseEnabled,
}: Readonly<{
  supabaseEnabled: boolean;
}>) {
  const [state, formAction] = useActionState(loginAction, initialState);

  return (
    <form className="flex flex-col gap-5" action={formAction}>

      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" placeholder="operator@buset.dev" />
        {state.fieldErrors?.email ? (
          <p className="text-sm text-destructive">{state.fieldErrors.email}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" placeholder="********" />
        {state.fieldErrors?.password ? (
          <p className="text-sm text-destructive">{state.fieldErrors.password}</p>
        ) : null}
      </div>

      {state.message ? (
        <p
          className={
            state.status === "error"
              ? "text-sm text-destructive"
              : "text-sm text-emerald-600"
          }
        >
          {state.message}
        </p>
      ) : null}

      <AuthSubmitButton label="Masuk ke dashboard" />

      <p className="text-sm text-muted-foreground">
        Belum punya akun?{" "}
        {supabaseEnabled ? (
          <Link href="/register" className="font-medium text-primary underline-offset-4 hover:underline">
            Daftar lewat Supabase
          </Link>
        ) : (
          <span>Minta admin membuat akun local untuk Anda.</span>
        )}
      </p>
    </form>
  );
}

function RegisterForm({
  supabaseEnabled,
}: Readonly<{
  supabaseEnabled: boolean;
}>) {
  const [state, formAction] = useActionState(registerAction, initialState);

  if (!supabaseEnabled) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Registrasi publik dimatikan saat Buset berjalan dalam mode local auth.
        </p>
        <p className="text-sm text-muted-foreground">
          Minta admin membuat akun local untuk Anda, lalu login dari halaman utama.
        </p>
        <Link href="/login" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          Kembali ke login
        </Link>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-5" action={formAction}>
      <p className="text-sm text-muted-foreground">
        Registrasi publik hanya dipakai untuk provider Supabase. Akun local dikelola admin dari dashboard.
      </p>

      <div className="flex flex-col gap-2">
        <Label htmlFor="fullName">Nama lengkap</Label>
        <Input id="fullName" name="fullName" placeholder="User Developer" />
        {state.fieldErrors?.fullName ? (
          <p className="text-sm text-destructive">{state.fieldErrors.fullName}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="username">Username</Label>
        <Input id="username" name="username" placeholder="username" />
        {state.fieldErrors?.username ? (
          <p className="text-sm text-destructive">{state.fieldErrors.username}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" placeholder="operator@buset.dev" />
        {state.fieldErrors?.email ? (
          <p className="text-sm text-destructive">{state.fieldErrors.email}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" placeholder="********" />
        {state.fieldErrors?.password ? (
          <p className="text-sm text-destructive">{state.fieldErrors.password}</p>
        ) : null}
      </div>

      {state.message ? (
        <p
          className={
            state.status === "error"
              ? "text-sm text-destructive"
              : "text-sm text-emerald-600"
          }
        >
          {state.message}
        </p>
      ) : null}

      <AuthSubmitButton label="Buat akun operator" />

      <p className="text-sm text-muted-foreground">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">
          Login di sini
        </Link>
      </p>
    </form>
  );
}

function AuthSubmitButton({
  label,
}: Readonly<{
  label: string;
}>) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? <LoaderCircleIcon className="animate-spin" /> : <LockKeyholeIcon />}
      {label}
    </Button>
  );
}
