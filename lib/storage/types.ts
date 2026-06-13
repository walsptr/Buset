export type TelegramObjectUploadInput = {
  token: string;
  chatId: string;
  fileName: string;
  payload: Buffer;
  caption?: string;
};

export type TelegramStoredObjectPart = {
  messageId: bigint;
  fileId: string;
  partSize: bigint;
};

export type TelegramObjectDownloadInput = {
  token: string;
  fileId: string;
};

export type TelegramObjectDeleteInput = {
  token: string;
  chatId: string;
  messageId: bigint;
};
