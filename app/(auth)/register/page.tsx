import { hasSupabaseAuthEnv } from "@/lib/auth/env";
import { AuthForm } from "@/components/auth-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function RegisterPage() {
  const supabaseEnabled = hasSupabaseAuthEnv();

  return (
    <Card className="rounded-3xl shadow-lg">
      <CardHeader className="space-y-2">
        <CardTitle className="text-2xl">Daftar operator via Supabase</CardTitle>
        <CardDescription>
          Registrasi publik hanya tersedia saat provider Supabase aktif. Akun local dikelola admin dari dashboard.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AuthForm mode="register" supabaseEnabled={supabaseEnabled} />
      </CardContent>
    </Card>
  );
}
