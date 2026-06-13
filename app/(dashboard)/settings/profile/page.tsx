import { ProfilePage } from "@/features/profile/components/profile-page";
import { getCurrentDashboardUser } from "@/lib/auth/session";

type SearchParams = Promise<{
  message?: string;
  error?: string;
}>;

function getQueryValue(value?: string) {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

export default async function ProfileSettingsPage({
  searchParams,
}: Readonly<{
  searchParams?: SearchParams;
}>) {
  const params = searchParams ? await searchParams : undefined;
  const message = getQueryValue(params?.message);
  const error = getQueryValue(params?.error);
  const actor = await getCurrentDashboardUser();

  if (!actor) {
    return <ProfilePage message={message} error={error} pageError="Sesi user tidak ditemukan." />;
  }

  return (
    <ProfilePage
      user={{
        authProvider: actor.authProvider,
        email: actor.email,
        username: actor.username,
        fullName: actor.fullName,
      }}
      message={message}
      error={error}
    />
  );
}
