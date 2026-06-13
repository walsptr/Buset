import { hasSupabaseAuthEnv } from "@/lib/auth/env";
import { AuthForm } from "@/components/auth-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function LoginPage() {
  const supabaseEnabled = hasSupabaseAuthEnv();

  return (
    <Card className="rounded-3xl shadow-lg">
      <CardHeader className="space-y-2">
        <CardTitle className="text-2xl">Masuk ke Buset</CardTitle>
        <CardDescription>
          Login menggunakan akun yang telah dibuat.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AuthForm mode="login" supabaseEnabled={supabaseEnabled} />
      </CardContent>
    </Card>
  );
}
