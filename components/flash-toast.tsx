"use client";

import { useEffect, useMemo, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

type FlashToastProps = {
  message?: string;
  error?: string;
};

export function FlashToast({ message, error }: Readonly<FlashToastProps>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const handledKeyRef = useRef<string | null>(null);

  const currentKey = useMemo(
    () => JSON.stringify({ message: message ?? null, error: error ?? null }),
    [error, message]
  );

  useEffect(() => {
    if (!message && !error) {
      handledKeyRef.current = null;
      return;
    }

    if (handledKeyRef.current === currentKey) {
      return;
    }

    if (message) {
      toast.success(message);
    }

    if (error) {
      toast.error(error);
    }

    handledKeyRef.current = currentKey;

    const nextSearchParams = new URLSearchParams(searchParams.toString());
    nextSearchParams.delete("message");
    nextSearchParams.delete("error");

    const query = nextSearchParams.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }, [currentKey, error, message, pathname, router, searchParams]);

  return null;
}
