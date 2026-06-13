import { getTelegramEnv } from "@/lib/telegram/env";
import type {
  TelegramApiFailure,
  TelegramApiSuccess,
} from "@/lib/telegram/types";
import type {
  TelegramObjectDeleteInput,
  TelegramObjectDownloadInput,
  TelegramObjectUploadInput,
  TelegramStoredObjectPart,
} from "@/lib/storage/types";

type TelegramMessageDocument = {
  file_id: string;
  file_unique_id: string;
  file_name?: string;
  mime_type?: string;
  file_size?: number;
};

type TelegramMessage = {
  message_id: number;
  document?: TelegramMessageDocument;
};

type TelegramFile = {
  file_id: string;
  file_unique_id: string;
  file_path?: string;
  file_size?: number;
};

async function parseTelegramPayload<T>(response: Response, method: string) {
  const payload = (await response.json()) as TelegramApiSuccess<T> | TelegramApiFailure;

  if (!response.ok || payload.ok === false) {
    const message =
      payload.ok === false
        ? payload.description ?? `Telegram API ${method} gagal dijalankan.`
        : `Telegram API ${method} gagal dijalankan.`;

    throw new Error(message);
  }

  return payload.result;
}

export async function uploadObjectToTelegram(
  input: TelegramObjectUploadInput
): Promise<TelegramStoredObjectPart> {
  const env = getTelegramEnv();
  const url = new URL(`/bot${input.token}/sendDocument`, env.TELEGRAM_API_BASE_URL);
  const formData = new FormData();

  formData.set("chat_id", input.chatId);

  if (input.caption) {
    formData.set("caption", input.caption);
  }

  formData.set(
    "document",
    new Blob([new Uint8Array(input.payload)], {
      type: "application/octet-stream",
    }),
    input.fileName
  );

  const response = await fetch(url, {
    method: "POST",
    body: formData,
    cache: "no-store",
  });

  const message = await parseTelegramPayload<TelegramMessage>(response, "sendDocument");

  if (!message.document?.file_id) {
    throw new Error("Telegram tidak mengembalikan metadata file untuk object yang diupload.");
  }

  return {
    messageId: BigInt(message.message_id),
    fileId: message.document.file_id,
    partSize: BigInt(input.payload.byteLength),
  };
}

export async function downloadObjectFromTelegram(input: TelegramObjectDownloadInput) {
  const env = getTelegramEnv();
  const fileMetaUrl = new URL(`/bot${input.token}/getFile`, env.TELEGRAM_API_BASE_URL);

  fileMetaUrl.searchParams.set("file_id", input.fileId);

  const fileMetaResponse = await fetch(fileMetaUrl, {
    method: "GET",
    cache: "no-store",
  });
  const fileMeta = await parseTelegramPayload<TelegramFile>(fileMetaResponse, "getFile");

  if (!fileMeta.file_path) {
    throw new Error("Telegram tidak mengembalikan file_path untuk object yang diminta.");
  }

  const downloadUrl = new URL(`/file/bot${input.token}/${fileMeta.file_path}`, env.TELEGRAM_API_BASE_URL);
  const downloadResponse = await fetch(downloadUrl, {
    method: "GET",
    cache: "no-store",
  });

  if (!downloadResponse.ok) {
    throw new Error("Gagal mengunduh payload object dari Telegram.");
  }

  const arrayBuffer = await downloadResponse.arrayBuffer();

  return Buffer.from(arrayBuffer);
}

export async function deleteObjectFromTelegram(input: TelegramObjectDeleteInput) {
  const env = getTelegramEnv();
  const url = new URL(`/bot${input.token}/deleteMessage`, env.TELEGRAM_API_BASE_URL);

  url.searchParams.set("chat_id", input.chatId);
  url.searchParams.set("message_id", input.messageId.toString());

  const response = await fetch(url, {
    method: "GET",
    cache: "no-store",
  });

  await parseTelegramPayload<boolean>(response, "deleteMessage");
}
