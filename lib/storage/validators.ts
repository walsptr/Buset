import { z } from "zod";

const fileSchema = z.custom<File>(
  (value) => typeof File !== "undefined" && value instanceof File && value.size > 0,
  {
    message: "File upload wajib diisi.",
  }
);

export const createBucketSchema = z.object({
  name: z.string().min(3, "Nama bucket minimal 3 karakter.").max(63),
  description: z.string().max(255).optional().or(z.literal("")),
  defaultStorageId: z.uuid("Default storage yang dipilih tidak valid."),
});

export const updateBucketSchema = createBucketSchema.extend({
  id: z.uuid("ID bucket tidak valid."),
});

export const uploadObjectSchema = z.object({
  bucketId: z.uuid("Bucket yang dipilih tidak valid."),
  objectKey: z.string().min(1, "Object key wajib diisi.").max(1024),
  file: fileSchema,
});

export const deleteObjectSchema = z.object({
  id: z.uuid("ID object tidak valid."),
  bucketId: z.uuid("Bucket object tidak valid."),
});
