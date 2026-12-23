"use client";

import {
  useCallback,
  useSyncExternalStore,
  type Dispatch,
  type SetStateAction,
} from "react";

const PREFERENCE_EVENT = "caraka:preference-change";

function readPreference(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function getServerSnapshot(): boolean {
  return false;
}

export function usePersistentBooleanPreference(
  key: string,
): [boolean, Dispatch<SetStateAction<boolean>>] {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const handleStorage = (event: StorageEvent) => {
        if (event.key === key || event.key === null) onChange();
      };

      window.addEventListener("storage", handleStorage);
      window.addEventListener(PREFERENCE_EVENT, onChange);

      return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener(PREFERENCE_EVENT, onChange);
      };
    },
    [key],
  );

  const getSnapshot = useCallback(() => readPreference(key), [key]);

  const value = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const setValue = useCallback<Dispatch<SetStateAction<boolean>>>(
    (nextValue) => {
      const currentValue = readPreference(key);
      const next =
        typeof nextValue === "function"
          ? nextValue(currentValue)
          : nextValue;

      try {
        window.localStorage.setItem(key, next ? "1" : "0");
      } catch (error) {
        console.error("Gagal menyimpan preferensi sidebar:", error);
      }

      window.dispatchEvent(new Event(PREFERENCE_EVENT));
    },
    [key],
  );

  return [value, setValue];
}
