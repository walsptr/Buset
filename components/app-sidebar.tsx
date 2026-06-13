"use client";

import Image from "next/image";
import Link from "next/link";
import * as React from "react";

import type { DashboardUser } from "@/lib/auth/types";
import { sidebarSections } from "@/lib/navigation";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  user: DashboardUser;
}) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader className="gap-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="data-[slot=sidebar-menu-button]:p-3"
              render={<Link href="/dashboard" />}
            >
              <div className="overflow-hidden rounded-xl border bg-white p-1">
                <Image
                  src="/logo.png"
                  alt="Buset logo"
                  width={28}
                  height={28}
                  className="size-7 object-contain"
                  priority
                />
              </div>
              <div className="grid flex-1 text-left leading-tight">
                <span className="font-semibold">Buset</span>
                <span className="text-xs text-muted-foreground">
                  Bucket S3 Telegram
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        <div className="rounded-2xl border bg-sidebar-accent/60 p-4">
          <div className="flex items-center gap-2">
            <Badge variant="outline">S3 First</Badge>
            <Badge variant="outline">Encryption First</Badge>
          </div>
          <p className="mt-3 text-sm text-sidebar-foreground/80">
            Object storage open source dengan Telegram sebagai physical storage
            backend dan dashboard manajemen yang siap berkembang.
          </p>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <NavMain sections={sidebarSections} />
      </SidebarContent>

      <SidebarFooter>
        <NavUser
          user={{
            name: user.fullName || user.username,
            email: user.email,
            avatar: user.avatarUrl ?? "",
          }}
        />
      </SidebarFooter>
    </Sidebar>
  );
}
