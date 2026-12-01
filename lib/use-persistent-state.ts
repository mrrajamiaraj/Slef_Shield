"use client";

import { useEffect, useState } from "react";

/**
 * useState that is mirrored to localStorage. Renders the default on the server and first
 * client paint, then hydrates from storage; every read/write is guarded (private mode etc.).
 */
export function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) setValue({ ...initial, ...JSON.parse(raw) });
    } catch {
      /* storage unavailable — keep defaults */
    }
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable — state still works for this session */
    }
  }, [key, value, loaded]);

  return [value, setValue] as const;
}
