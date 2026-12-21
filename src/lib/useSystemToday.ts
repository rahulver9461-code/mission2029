"use client";

import { useEffect, useState } from "react";
import { todayKey } from "@/lib/utils";

/**
 * Returns the live local system date key (YYYY-MM-DD).
 * Syncs immediately on mount (avoiding stale SSR/build-time dates) and checks
 * every 30 seconds so midnight rollovers update the dashboard and countdown automatically.
 */
export function useSystemToday(): string {
  const [today, setToday] = useState<string>(() => todayKey(new Date()));

  useEffect(() => {
    const sync = () => {
      const current = todayKey(new Date());
      setToday((prev) => (prev === current ? prev : current));
    };
    sync();
    const timer = window.setInterval(sync, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return today;
}
