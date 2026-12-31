"use client";

import { useEffect, useSyncExternalStore } from "react";

export type AssetTotal = { total: number; label: string; detail?: string };

let current: AssetTotal | null = null;
const listeners = new Set<() => void>();

function set(value: AssetTotal | null) {
  current = value;
  listeners.forEach((listener) => listener());
}

/** A page says how many assets the current selection holds; the header shows it. */
export function useShareAssetTotal(value: AssetTotal | null) {
  const key = value ? `${value.total}|${value.label}|${value.detail ?? ""}` : "";
  useEffect(() => {
    set(value);
    return () => set(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

export function useAssetTotal(): AssetTotal | null {
  return useSyncExternalStore(
    (listener) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    () => current,
    () => null,
  );
}

export const count = (value: number) => value.toLocaleString("en-GB");
