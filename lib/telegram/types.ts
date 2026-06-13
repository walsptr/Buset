export type TelegramApiSuccess<T> = {
  ok: true;
  result: T;
};

export type TelegramApiFailure = {
  ok: false;
  description?: string;
  error_code?: number;
};

export type TelegramBotProfile = {
  id: number;
  is_bot: boolean;
  first_name: string;
  username?: string;
};

export type TelegramChat = {
  id: number;
  title?: string;
  username?: string;
  type: "private" | "group" | "supergroup" | "channel";
};
