"use client";

import { useSyncExternalStore } from "react";
import {
  getDemoStoreServerSnapshot,
  getDemoStoreSnapshot,
  subscribeDemoStore,
} from "@/lib/demo/store";
import type { DemoStoreData } from "@/lib/demo/types";

export function useDemoStore(): DemoStoreData {
  return useSyncExternalStore(
    subscribeDemoStore,
    getDemoStoreSnapshot,
    getDemoStoreServerSnapshot
  );
}

export function useHydrated() {
  return useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false
  );
}
