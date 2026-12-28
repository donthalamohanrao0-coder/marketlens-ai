"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
// Re-reads server data so new research appears without a manual reload.
export function AutoRefresh({ ms = 4000 }: { ms?: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => document.visibilityState === "visible" && router.refresh(), ms);
    return () => clearInterval(t);
  }, [router, ms]);
  return null;
}
