"use client";

import * as React from "react";
import { MonitorCogIcon, MoonStarIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";

export function ModeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isClient = React.useSyncExternalStore(
    React.useCallback(() => () => undefined, []),
    () => true,
    () => false
  );
  const isDark = resolvedTheme === "dark";
  const Icon = !isClient ? MonitorCogIcon : isDark ? SunIcon : MoonStarIcon;

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      className="size-9"
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      <Icon />
      <span className="sr-only">Toggle color mode</span>
    </Button>
  );
}
