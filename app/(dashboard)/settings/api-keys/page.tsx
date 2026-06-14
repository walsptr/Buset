import { cookies } from "next/headers";

import { ApiKeysPage } from "@/features/api-keys/components/api-keys-page";
import { isApiKeysDialogType } from "@/features/api-keys/components/api-keys-dialog-state";
import { getCurrentDashboardUser } from "@/lib/auth/session";
import {
  GENERATED_API_KEY_COOKIE,
  GENERATED_PRESIGNED_URL_COOKIE,
} from "@/lib/identity/constants";
import { GLOBAL_RESOURCE, PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { listApiKeys } from "@/repositories/api-key-repository";
import { listServiceAccounts } from "@/repositories/service-account-repository";
import { assertDashboardPermission } from "@/services/authorization-service";

type SearchParams = Promise<{
  dialog?: string;
  message?: string;
  error?: string;
}>;

function getQueryValue(value?: string) {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function parseGeneratedCredential(rawValue?: string) {
  if (!rawValue) {
    return undefined;
  }

  try {
    const parsed = JSON.parse(rawValue) as {
      accessKey?: string;
      secretKey?: string;
    };

    if (!parsed.accessKey || !parsed.secretKey) {
      return undefined;
    }

    return {
      accessKey: parsed.accessKey,
      secretKey: parsed.secretKey,
    };
  } catch {
    return undefined;
  }
}

function parseGeneratedPresignedUrl(rawValue?: string) {
  if (!rawValue) {
    return undefined;
  }

  try {
    const parsed = JSON.parse(rawValue) as {
      apiKeyId?: string;
      accessKey?: string;
      method?: "PUT" | "GET";
      bucket?: string;
      objectKey?: string;
      expiresIn?: number;
      expiresAt?: string;
      url?: string;
      curlCommand?: string;
    };

    if (
      !parsed.apiKeyId ||
      !parsed.accessKey ||
      !parsed.method ||
      !parsed.bucket ||
      !parsed.objectKey ||
      typeof parsed.expiresIn !== "number" ||
      !parsed.expiresAt ||
      !parsed.url ||
      !parsed.curlCommand
    ) {
      return undefined;
    }

    return {
      apiKeyId: parsed.apiKeyId,
      accessKey: parsed.accessKey,
      method: parsed.method,
      bucket: parsed.bucket,
      objectKey: parsed.objectKey,
      expiresIn: parsed.expiresIn,
      expiresAt: parsed.expiresAt,
      url: parsed.url,
      curlCommand: parsed.curlCommand,
    };
  } catch {
    return undefined;
  }
}

export default async function ApiKeysSettingsPage({
  searchParams,
}: Readonly<{
  searchParams?: SearchParams;
}>) {
  const params = searchParams ? await searchParams : undefined;
  const rawDialog = getQueryValue(params?.dialog);
  const activeDialog = isApiKeysDialogType(rawDialog) ? rawDialog : undefined;
  const message = getQueryValue(params?.message);
  const error = getQueryValue(params?.error);
  const cookieStore = await cookies();
  const generatedCredential = parseGeneratedCredential(
    cookieStore.get(GENERATED_API_KEY_COOKIE)?.value
  );
  const generatedPresignedUrl = parseGeneratedPresignedUrl(
    cookieStore.get(GENERATED_PRESIGNED_URL_COOKIE)?.value
  );
  const actor = await getCurrentDashboardUser();

  if (!actor) {
    return (
      <ApiKeysPage
        serviceAccounts={[]}
        apiKeys={[]}
        generatedCredential={generatedCredential}
        generatedPresignedUrl={generatedPresignedUrl}
        pageError="Sesi user tidak ditemukan."
      />
    );
  }

  let serviceAccounts: Awaited<ReturnType<typeof listServiceAccounts>> = [];
  let apiKeys: Awaited<ReturnType<typeof listApiKeys>> = [];
  let pageError: string | undefined;

  try {
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.apiKey.list,
      resource: GLOBAL_RESOURCE,
    });
    await assertDashboardPermission(actor, {
      action: PERMISSION_ACTIONS.serviceAccount.list,
      resource: GLOBAL_RESOURCE,
    });
    [serviceAccounts, apiKeys] = await Promise.all([listServiceAccounts(), listApiKeys()]);
  } catch (caughtError) {
    serviceAccounts = [];
    apiKeys = [];
    pageError =
      caughtError instanceof Error ? caughtError.message : "Akses ke halaman API keys ditolak.";
  }

  return (
    <ApiKeysPage
      serviceAccounts={serviceAccounts.map((item) => ({
        id: item.id,
        name: item.name,
        isActive: item.isActive,
      }))}
      activeDialog={activeDialog}
      apiKeys={apiKeys.map((item) => ({
        id: item.id,
        serviceAccountId: item.serviceAccountId,
        serviceAccountName: item.serviceAccountName,
        accessKey: item.accessKey,
        isActive: item.isActive,
        serviceAccountIsActive: item.serviceAccountIsActive,
        createdAt: item.createdAt,
      }))}
      generatedCredential={generatedCredential}
      generatedPresignedUrl={generatedPresignedUrl}
      message={message}
      error={error}
      pageError={pageError}
    />
  );
}
