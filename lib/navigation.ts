import {
  BotIcon,
  FolderKanbanIcon,
  KeyRoundIcon,
  LayoutDashboardIcon,
  LogsIcon,
  ShieldIcon,
  Users2Icon,
  UsersIcon,
  VaultIcon,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { PERMISSION_ACTIONS } from "@/lib/permissions/constants";
import { buildAuditLogsResource, buildGlobalResource } from "@/lib/permissions/resource";

export type NavigationItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  description?: string;
  permissionAction?: string;
  permissionResource?: string;
};

export type NavigationSection = {
  id:
    | "overview"
    | "telegram-infrastructure"
    | "identity-access"
    | "programmatic-access"
    | "observability";
  title: string;
  items: NavigationItem[];
};

export const sidebarSections: NavigationSection[] = [
  {
    id: "overview",
    title: "Overview",
    items: [
      {
        title: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboardIcon,
        description: "Ringkasan operasional workspace Buset.",
      },
      {
        title: "Buckets",
        href: "/buckets",
        icon: FolderKanbanIcon,
        description: "Bucket explorer dan operasi object harian.",
      },
    ],
  },
  {
    id: "telegram-infrastructure",
    title: "Telegram Infrastructure",
    items: [
      {
        title: "Bots",
        href: "/settings/bots",
        icon: BotIcon,
        description: "Kelola bot Telegram untuk jalur upload dan download.",
        permissionAction: PERMISSION_ACTIONS.bot.list,
        permissionResource: buildGlobalResource(),
      },
      {
        title: "Storages",
        href: "/settings/storages",
        icon: VaultIcon,
        description: "Kelola group, channel, dan storage backend Telegram.",
        permissionAction: PERMISSION_ACTIONS.storage.list,
        permissionResource: buildGlobalResource(),
      },
    ],
  },
  {
    id: "identity-access",
    title: "Identity & Access",
    items: [
      {
        title: "Users",
        href: "/settings/users",
        icon: UsersIcon,
        description: "Kelola interactive user untuk dashboard Buset.",
        permissionAction: PERMISSION_ACTIONS.user.list,
        permissionResource: buildGlobalResource(),
      },
      {
        title: "Groups",
        href: "/settings/groups",
        icon: Users2Icon,
        description: "Kelola group IAM dan membership user.",
        permissionAction: PERMISSION_ACTIONS.group.list,
        permissionResource: buildGlobalResource(),
      },
      {
        title: "Policies",
        href: "/settings/policies",
        icon: ShieldIcon,
        description: "Definisikan allow dan deny policy untuk resource Buset.",
        permissionAction: PERMISSION_ACTIONS.policy.list,
        permissionResource: buildGlobalResource(),
      },
    ],
  },
  {
    id: "programmatic-access",
    title: "Programmatic Access",
    items: [
      {
        title: "Service Accounts",
        href: "/settings/service-accounts",
        icon: Users2Icon,
        description: "Kelola identitas non-interaktif untuk aplikasi dan automasi.",
        permissionAction: PERMISSION_ACTIONS.serviceAccount.list,
        permissionResource: buildGlobalResource(),
      },
      {
        title: "API Keys",
        href: "/settings/api-keys",
        icon: KeyRoundIcon,
        description: "Kelola access key dan secret key untuk S3 API.",
        permissionAction: PERMISSION_ACTIONS.apiKey.list,
        permissionResource: buildGlobalResource(),
      },
    ],
  },
  {
    id: "observability",
    title: "Observability",
    items: [
      {
        title: "Audit Logs",
        href: "/settings/audit",
        icon: LogsIcon,
        description: "Pantau event sensitif dan aktivitas actor di Buset.",
        permissionAction: PERMISSION_ACTIONS.audit.list,
        permissionResource: buildAuditLogsResource(),
      },
    ],
  },
];

export const settingsNavigationSections = sidebarSections.filter(
  (section) => section.id !== "overview"
);

export const settingsShortcutItems = settingsNavigationSections.flatMap(
  (section) => section.items
);

export const routeTitles: Record<string, { title: string; description: string }> = {
  "/dashboard": {
    title: "Dashboard",
    description: "Ringkasan operasional Buset, kapasitas object storage, dan status Telegram backend.",
  },
  "/buckets": {
    title: "Buckets",
    description: "Shell awal Bucket Explorer untuk browse, search, upload, download, dan delete object.",
  },
  "/settings/bots": {
    title: "Telegram Bots",
    description: "Kelola multi bot yang akan dipakai sebagai jalur upload dan download object.",
  },
  "/settings/storages": {
    title: "Telegram Storages",
    description: "Atur group, supergroup, atau channel Telegram sebagai storage backend yang dapat diverifikasi.",
  },
  "/settings/users": {
    title: "Users",
    description: "Kelola interactive users yang dapat masuk ke dashboard Buset.",
  },
  "/settings/groups": {
    title: "Groups",
    description: "Kelola group IAM untuk menyederhanakan assignment policy antar pengguna.",
  },
  "/settings/policies": {
    title: "Policies",
    description: "Definisikan policy model ala AWS IAM untuk bucket, object, bot, storage, dan resource lain.",
  },
  "/settings/service-accounts": {
    title: "Service Accounts",
    description: "Sediakan identitas non-interaktif untuk backup job, script, CI/CD, dan aplikasi.",
  },
  "/settings/api-keys": {
    title: "API Keys",
    description: "Kelola access key dan secret key yang dipakai service account untuk akses API.",
  },
  "/settings/profile": {
    title: "Profile",
    description: "Lihat identitas user aktif, status keamanan akun, dan shortcut ke akses programmatic.",
  },
  "/settings/audit": {
    title: "Audit Logs",
    description: "Pantau login, upload, download, delete, dan perubahan policy dari seluruh actor.",
  },
  "/login": {
    title: "Login",
    description: "Masuk ke dashboard Buset dengan fondasi yang siap dihubungkan ke Supabase Auth.",
  },
  "/register": {
    title: "Register",
    description: "Daftarkan operator baru ke dashboard Buset pada tahap integrasi auth berikutnya.",
  },
};
