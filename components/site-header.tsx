"use client";

import { usePathname } from "next/navigation";

import { routeTitles } from "@/lib/navigation";
import { ModeToggle } from "@/components/mode-toggle";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function SiteHeader() {
  const pathname = usePathname();
  const currentRoute = routeTitles[pathname] ?? routeTitles["/dashboard"];

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center justify-between gap-4 px-4 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="h-4 data-vertical:self-auto"
          />
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-semibold">
              {currentRoute.title}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {currentRoute.description}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ModeToggle />
        </div>
      </div>
    </header>
  );
}
