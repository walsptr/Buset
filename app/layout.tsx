import type { Metadata } from "next";
import { Figtree, Geist_Mono } from "next/font/google";

import { Providers } from "@/components/providers";
import { bootstrapAdminIfNeeded } from "@/services/bootstrap-auth-service";
import { cn } from "@/lib/utils";

import "./globals.css";

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: {
    default: "Buset",
    template: "%s | Buset",
  },
  description:
    "Buset adalah dashboard object storage berbasis Telegram dengan API S3 compatible.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await bootstrapAdminIfNeeded();

  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={cn("h-full antialiased", figtree.variable, geistMono.variable)}
    >
      <body className="min-h-full bg-background text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
