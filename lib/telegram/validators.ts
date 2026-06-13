import { z } from "zod";

export const storageTypeValues = ["group", "supergroup", "channel"] as const;

export const createBotSchema = z.object({
  name: z.string().min(3, "Nama bot minimal 3 karakter.").max(64),
  token: z.string().min(10, "Token bot wajib diisi."),
});

export const updateBotSchema = createBotSchema.extend({
  id: z.uuid("ID bot tidak valid."),
  token: z.string().min(10, "Token bot minimal 10 karakter.").optional().or(z.literal("")),
});

export const createStorageSchema = z.object({
  name: z.string().min(3, "Nama storage minimal 3 karakter.").max(64),
  botId: z.uuid("Bot yang dipilih tidak valid."),
  chatId: z.string().min(3, "Chat ID wajib diisi."),
  type: z.enum(storageTypeValues, "Tipe storage tidak valid."),
});

export const updateStorageSchema = createStorageSchema.extend({
  id: z.uuid("ID storage tidak valid."),
});

export type TelegramFieldName =
  | "name"
  | "token"
  | "botId"
  | "chatId"
  | "type";

export type TelegramActionState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Partial<Record<TelegramFieldName, string>>;
};

export const initialTelegramActionState: TelegramActionState = {
  status: "idle",
};
