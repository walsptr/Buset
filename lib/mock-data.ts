import {
  BotIcon,
  DatabaseZapIcon,
  FolderGit2Icon,
  HardDriveDownloadIcon,
  ShieldCheckIcon,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type StatCardItem = {
  title: string;
  value: string;
  description: string;
  trend: string;
  icon: LucideIcon;
};

export const dashboardStats: StatCardItem[] = [
  {
    title: "Total Buckets",
    value: "12",
    description: "Bucket aktif lintas backup, documents, images, dan logs.",
    trend: "+2 minggu ini",
    icon: FolderGit2Icon,
  },
  {
    title: "Total Objects",
    value: "28.490",
    description: "Metadata object terenkripsi yang siap dilayani lewat API S3 compatible.",
    trend: "+1.842 object baru",
    icon: HardDriveDownloadIcon,
  },
  {
    title: "Storage Usage",
    value: "386 GB",
    description: "Akumulasi encrypted size yang saat ini tersebar di beberapa Telegram storage.",
    trend: "72% dari target fase MVP",
    icon: DatabaseZapIcon,
  },
  {
    title: "Active Bots",
    value: "4",
    description: "Bot Telegram yang tersedia untuk operasi upload, download, dan verifikasi storage.",
    trend: "1 bot butuh rotasi token",
    icon: BotIcon,
  },
  {
    title: "Active Storages",
    value: "9",
    description: "Group dan channel Telegram yang telah lolos verifikasi akses.",
    trend: "8 sehat, 1 perlu pengecekan",
    icon: ShieldCheckIcon,
  },
];

export const bucketExplorerItems = [
  {
    name: "backup",
    storage: "channel:ops-backup",
    objects: "8.420",
    encryption: "AES-256-GCM",
    status: "Healthy",
  },
  {
    name: "documents",
    storage: "group:legal-archive",
    objects: "6.180",
    encryption: "AES-256-GCM",
    status: "Healthy",
  },
  {
    name: "images",
    storage: "supergroup:media-storage",
    objects: "11.720",
    encryption: "AES-256-GCM",
    status: "Monitoring",
  },
  {
    name: "logs",
    storage: "channel:infra-logs",
    objects: "2.170",
    encryption: "AES-256-GCM",
    status: "Healthy",
  },
];

export const recentEvents = [
  {
    title: "Bot verification complete",
    description: "bot-telegram-ops berhasil diverifikasi dan siap menerima upload object baru.",
  },
  {
    title: "Audit trail enabled",
    description: "Pencatatan login, upload, download, delete, dan policy change telah disiapkan pada shell awal.",
  },
  {
    title: "Bucket explorer staged",
    description: "Pencarian object, daftar bucket, dan CTA upload sudah tersedia sebagai placeholder yang siap dihubungkan ke backend.",
  },
];

export const settingsHighlights = {
  bots: [
    "Daftar bot aktif, token status, dan health summary.",
    "CTA untuk create, rotate, dan verify bot.",
    "Placeholder table siap diganti ke data repository/service layer.",
  ],
  storages: [
    "Ringkasan jumlah group, supergroup, dan channel.",
    "Status verifikasi akses storage Telegram.",
    "Area placeholder untuk mapping bucket default ke storage.",
  ],
  users: [
    "Table user interaktif dengan email, username, dan status aktif.",
    "Action placeholder untuk invite, disable, dan edit profile.",
    "Persiapan integrasi Supabase Auth sebagai auth provider awal.",
  ],
  groups: [
    "List group IAM seperti Administrators, Developers, dan Operators.",
    "Ringkasan jumlah member per group.",
    "Placeholder membership management dan assignment policy.",
  ],
  policies: [
    "Preview policy document berbasis action dan resource.",
    "Contoh kebijakan allow all dan read-only.",
    "Siap dihubungkan ke editor JSON policy pada tahap berikutnya.",
  ],
  "service-accounts": [
    "Daftar identitas non-interaktif untuk automation.",
    "Status aktif dan penggunaan untuk backup, scripts, atau CI/CD.",
    "CTA placeholder untuk create dan revoke service account.",
  ],
  "api-keys": [
    "Pasangan access key dan secret key hash untuk service account.",
    "Status aktif, rotasi kunci, dan indikator last-used placeholder.",
    "Ruang untuk sinkronisasi ke model kompatibel AWS S3 key pair.",
  ],
  audit: [
    "Feed kejadian login, logout, upload, download, dan delete.",
    "Filter placeholder berdasarkan actor, resource, dan action.",
    "Siap dipadukan dengan audit_logs di database PostgreSQL.",
  ],
};
