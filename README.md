<p align="center">
  <img src="public/logo.png" alt="Buset logo" width="140" />
</p>

<h1 align="center">Buset (Bucket S3 Telegram)</h1>

<p align="center">
  <strong>Open source S3-compatible object storage powered by Telegram.</strong>
</p>

<p align="center">
  Buset memakai Telegram Group atau Channel sebagai physical storage backend, lalu membungkusnya dengan dashboard web, IAM, enkripsi object, dan API yang kompatibel dengan pola S3.
</p>

## Tentang Buset

Buset adalah platform object storage open source yang didesain dengan prinsip **S3 first**. Aplikasi klien tetap berinteraksi seperti object storage pada umumnya, sementara file sebenarnya disimpan ke Telegram setelah terlebih dahulu dienkripsi.

Buset cocok untuk:

- eksperimen self-hosted object storage berbasis Telegram
- sandbox atau lab environment untuk S3-compatible workflow
- eksplorasi arsitektur storage driver yang dapat diganti
- manajemen bucket, object, IAM, service account, dan API key melalui dashboard web

## Highlight Utama

- S3-compatible API dengan AWS Signature Version 4
- Dashboard web berbasis Next.js
- IAM dasar: users, groups, policies
- Service accounts dan API keys untuk akses S3
- Multi Telegram bot dan multi Telegram storage
- Enkripsi object sebelum payload dikirim ke Telegram
- Audit logs untuk aksi penting
- Arsitektur storage driver yang bisa dikembangkan

## Status Project

- Versi saat ini: `v0.1.0`
- Status: `MVP aktif / early-stage`
- Fokus saat ini:
  - memperkuat core S3 compatibility
  - merapikan UX dashboard
  - memperkeras security dan reliability untuk deployment nyata

Yang sudah tersedia saat ini:

- hybrid auth:
  - local auth sebagai jalur utama
  - Supabase Auth sebagai provider opsional
- IAM dasar:
  - users
  - groups
  - policies
- service accounts dan API keys
- Telegram bots dan Telegram storages management
- buckets dan object explorer berbasis data database nyata
- upload, download, delete, dan head object
- `ListObjectsV2`
- presigned URL untuk upload dan download object
- audit logs dashboard
- dashboard statistik dan storage activity real data

## Arsitektur Singkat

```text
Dashboard UI
    |
    v
Buset Core
    |------------------- PostgreSQL
    |
    |------------------- S3 API Layer
    |
    v
Storage Driver
    |
    v
Telegram Driver
    |
    v
Telegram API
    |
    v
Telegram Group / Channel
```

Prinsip desain utama:

- `S3 First`: Buset didesain sebagai object storage terlebih dahulu
- `Telegram Agnostic Core`: Telegram adalah driver pertama, bukan satu-satunya
- `Encryption First`: file dienkripsi sebelum dikirim ke Telegram

## Tech Stack

- Frontend: `Next.js`, `TypeScript`, `Tailwind CSS`, `shadcn/ui`
- Data fetching/UI state: `TanStack Query`, `React Hook Form`, `Zod`
- Backend: `Next.js Route Handlers`, `Next.js Server Actions`
- Database: `PostgreSQL 16+`
- ORM dan migration: `Drizzle ORM`, `Drizzle Kit`
- Auth: local auth + optional `Supabase Auth`
- Encryption: `AES-256-GCM`
- Deployment awal: `Docker Compose`

## Quick Start Lokal

### 1. Clone repository

```bash
git clone <repo-url>
cd buset_v2
```

### 2. Install dependency

```bash
npm install
```

### 3. Salin file environment

```bash
cp .env.example .env
```

### 4. Isi environment minimal

Wajib diisi untuk menjalankan app secara lokal:

- Database
  - `DATABASE_URL`
- Session dan bootstrap admin
  - `AUTH_SESSION_SECRET`
  - `AUTH_BOOTSTRAP_ADMIN_EMAIL`
  - `AUTH_BOOTSTRAP_ADMIN_PASSWORD`
  - `AUTH_BOOTSTRAP_ADMIN_USERNAME`
  - `AUTH_BOOTSTRAP_ADMIN_FULL_NAME`
  - `IAM_BOOTSTRAP_ADMIN_EMAIL`
- Secret enkripsi dan Telegram
  - `TELEGRAM_BOT_TOKEN_SECRET`
  - `OBJECT_ENCRYPTION_MASTER_KEY`
  - `TELEGRAM_API_BASE_URL`
- S3
  - `S3_REGION`
  - `S3_CREDENTIAL_SECRET`

Opsional:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 5. Jalankan PostgreSQL

```bash
docker compose up -d postgres
```

### 6. Jalankan migration

```bash
npm run db:migrate
```

Jika Anda sedang mengubah schema dan ingin generate migration baru:

```bash
npm run db:generate
```

### 7. Jalankan development server

```bash
npm run dev
```

Buka aplikasi di [http://localhost:3000](http://localhost:3000).

## Menjalankan Dengan Docker Compose

Repo ini sudah menyediakan `Dockerfile` dan `docker-compose.yml`.

Untuk menjalankan stack dasar:

```bash
docker compose up --build
```

Catatan:

- service `app` dan `postgres` sudah didefinisikan di `docker-compose.yml`
- Anda tetap perlu menyiapkan environment yang dibutuhkan aplikasi
- default port:
  - app: `3000`
  - postgres: `5432`

Jika hanya butuh database untuk development lokal:

```bash
docker compose up -d postgres
```

## Scripts Penting

- `npm run dev`: menjalankan Next.js development server
- `npm run build`: build production
- `npm run start`: menjalankan hasil build production
- `npm run lint`: menjalankan ESLint
- `npm run db:generate`: generate migration Drizzle
- `npm run db:migrate`: apply migration ke PostgreSQL
- `npm run db:push`: push schema langsung ke database
- `npm run db:studio`: membuka Drizzle Studio

## Fitur yang Sudah Tersedia

### Authentication

- local auth untuk login dashboard
- bootstrap admin pertama dari environment
- optional Supabase Auth
- session aplikasi disimpan di database

### IAM

- users
- groups
- policies
- assignment policy langsung dan lewat group
- fallback bootstrap admin untuk recovery

### Telegram Management

- CRUD Telegram bots
- verifikasi bot via Telegram Bot API
- CRUD Telegram storages
- verifikasi akses storage via `getChat`

### Buckets dan Objects

- bucket explorer berbasis database nyata
- create dan delete bucket
- upload object terenkripsi
- download object
- delete object
- object search

### S3 API

- `GET /s3`
- `PUT /s3/{bucket}`
- `DELETE /s3/{bucket}`
- `HEAD /s3/{bucket}`
- `PUT /s3/{bucket}/{key}`
- `GET /s3/{bucket}/{key}`
- `DELETE /s3/{bucket}/{key}`
- `HEAD /s3/{bucket}/{key}`
- `GET /s3/{bucket}?list-type=2`

### Security dan Access

- AWS Signature Version 4
- presigned URL untuk `PUT` dan `GET` object
- evaluasi IAM untuk dashboard dan service account
- enkripsi object sebelum upload ke Telegram

### Dashboard

- statistik bucket, object, storage usage, active bots, active storages
- storage activity dengan data real
- bucket explorer
- audit logs

## Struktur Repo Singkat

```text
app/            Next.js app router, dashboard pages, auth pages, route handlers
components/     shared UI components
features/       feature-level UI dan domain presentation
lib/            auth, permissions, encryption, database, S3, storage helpers
repositories/   akses data dan query database
services/       business logic dan orchestration layer
drizzle/        migration SQL dan metadata Drizzle
public/         static assets termasuk logo
```

## Catatan Development

- UUID digenerate di application layer menggunakan UUIDv7
- database utama yang ditargetkan adalah PostgreSQL
- object saat ini masih memakai pendekatan `single-part upload`
- Supabase bersifat opsional, bukan dependency wajib
- project ini masih berada pada fase awal, jadi struktur dan fitur masih akan terus berkembang

## Roadmap Singkat

Fokus pengembangan berikutnya secara umum:

- hardening kompatibilitas S3
- penguatan test dan observability
- penyempurnaan deployment self-hosted
- peningkatan reliability storage workflow
- perluasan driver storage di luar Telegram

## Lisensi

Project ini sudah menyertakan file lisensi di [LICENSE](file:///d:/Pekerjaan/Self%20Project/buset_v2/LICENSE). Silakan lihat file tersebut untuk detail hak penggunaan, distribusi, dan kontribusi.
