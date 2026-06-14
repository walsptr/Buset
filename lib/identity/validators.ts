import { z } from "zod";

const policyDocumentJsonSchema = z
  .string()
  .min(1, "Document policy wajib diisi.")
  .transform((value, ctx) => {
    try {
      return JSON.parse(value) as unknown;
    } catch {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Document policy harus berupa JSON yang valid.",
      });
      return z.NEVER;
    }
  });

export const createServiceAccountSchema = z.object({
  name: z.string().min(3, "Nama service account minimal 3 karakter.").max(100),
  description: z.string().max(255).optional().or(z.literal("")),
  isActive: z.enum(["true", "false"]).transform((value) => value === "true"),
});

export const updateServiceAccountSchema = createServiceAccountSchema.extend({
  id: z.uuid("ID service account tidak valid."),
});

export const createApiKeySchema = z.object({
  serviceAccountId: z.uuid("Service account yang dipilih tidak valid."),
});

export const updateApiKeyStatusSchema = z.object({
  id: z.uuid("ID API key tidak valid."),
  isActive: z.enum(["true", "false"]).transform((value) => value === "true"),
});

export const deleteApiKeySchema = z.object({
  id: z.uuid("ID API key tidak valid."),
});

export const generatePresignedUrlSchema = z.object({
  apiKeyId: z.uuid("API key yang dipilih tidak valid."),
  secretKey: z.string().min(1, "Secret key wajib diisi."),
  method: z.enum(["PUT", "GET"], "Method presigned URL tidak valid."),
  bucket: z.string().trim().min(3, "Nama bucket minimal 3 karakter."),
  objectKey: z.string().trim().min(1, "Object key wajib diisi."),
  expiresIn: z
    .string()
    .trim()
    .regex(/^\d+$/, "Durasi expiry harus berupa angka bulat positif.")
    .transform((value) => Number.parseInt(value, 10))
    .refine(
      (value) => Number.isInteger(value) && value >= 1 && value <= 604800,
      "Durasi expiry harus berada pada rentang 1-604800 detik."
    ),
});

export const updateUserStatusSchema = z.object({
  id: z.uuid("ID user tidak valid."),
  isActive: z.enum(["true", "false"]).transform((value) => value === "true"),
});

export const createLocalUserSchema = z.object({
  email: z.email("Email user tidak valid."),
  username: z
    .string()
    .min(3, "Username minimal 3 karakter.")
    .max(32, "Username maksimal 32 karakter.")
    .regex(/^[a-z0-9-_.]+$/i, "Username hanya boleh berisi huruf, angka, dash, underscore, atau titik."),
  fullName: z.string().min(3, "Nama lengkap minimal 3 karakter.").max(120),
  password: z.string().min(8, "Password minimal 8 karakter."),
});

export const resetLocalUserPasswordSchema = z.object({
  userId: z.uuid("ID user tidak valid."),
  password: z.string().min(8, "Password baru minimal 8 karakter."),
});

export const deleteUserSchema = z.object({
  id: z.uuid("ID user tidak valid."),
});

export const updateCurrentProfileSchema = z.object({
  fullName: z.string().min(3, "Nama minimal 3 karakter.").max(120, "Nama maksimal 120 karakter."),
  username: z
    .string()
    .min(3, "Username minimal 3 karakter.")
    .max(32, "Username maksimal 32 karakter.")
    .regex(/^[a-z0-9-_.]+$/i, "Username hanya boleh berisi huruf, angka, dash, underscore, atau titik."),
});

export const changeCurrentPasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Password saat ini wajib diisi."),
    newPassword: z.string().min(8, "Password baru minimal 8 karakter."),
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi."),
  })
  .superRefine((value, ctx) => {
    if (value.newPassword !== value.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "Konfirmasi password harus sama dengan password baru.",
      });
    }
  });

export const assignUserPolicySchema = z.object({
  userId: z.uuid("ID user tidak valid."),
  policyId: z.uuid("ID policy tidak valid."),
});

export const unassignUserPolicySchema = z.object({
  assignmentId: z.uuid("ID assignment policy user tidak valid."),
});

export const createGroupSchema = z.object({
  name: z.string().min(3, "Nama group minimal 3 karakter.").max(100),
  description: z.string().max(255).optional().or(z.literal("")),
});

export const updateGroupSchema = createGroupSchema.extend({
  id: z.uuid("ID group tidak valid."),
});

export const addGroupMemberSchema = z.object({
  groupId: z.uuid("ID group tidak valid."),
  userId: z.uuid("ID user tidak valid."),
});

export const removeGroupMemberSchema = z.object({
  membershipId: z.uuid("ID membership group tidak valid."),
  groupId: z.uuid("ID group tidak valid."),
});

export const assignGroupPolicySchema = z.object({
  groupId: z.uuid("ID group tidak valid."),
  policyId: z.uuid("ID policy tidak valid."),
});

export const unassignGroupPolicySchema = z.object({
  assignmentId: z.uuid("ID assignment policy group tidak valid."),
  groupId: z.uuid("ID group tidak valid."),
});

export const createPolicySchema = z.object({
  name: z.string().min(3, "Nama policy minimal 3 karakter.").max(100),
  description: z.string().max(255).optional().or(z.literal("")),
  document: policyDocumentJsonSchema,
});

export const updatePolicySchema = createPolicySchema.extend({
  id: z.uuid("ID policy tidak valid."),
});

export const deletePolicySchema = z.object({
  id: z.uuid("ID policy tidak valid."),
});

export const assignServiceAccountPolicySchema = z.object({
  serviceAccountId: z.uuid("ID service account tidak valid."),
  policyId: z.uuid("ID policy tidak valid."),
});

export const unassignServiceAccountPolicySchema = z.object({
  assignmentId: z.uuid("ID assignment policy service account tidak valid."),
  serviceAccountId: z.uuid("ID service account tidak valid."),
});
