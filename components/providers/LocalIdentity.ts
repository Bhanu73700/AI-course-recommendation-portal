"use client";

import { useSyncExternalStore } from "react";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("courseai-local-profile", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("courseai-local-profile", callback);
  };
}
function getSnapshot() {
  try { return localStorage.getItem("courseai-user"); } catch { return null; }
}
function getServerSnapshot() { return null; }

export function useLocalIdentity() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  try {
    const value = snapshot ? JSON.parse(snapshot) : null;
    return { user: typeof value?.name === "string" && typeof value?.email === "string" ? { name: value.name as string, email: value.email as string } : null };
  } catch {
    return { user: null };
  }
}
