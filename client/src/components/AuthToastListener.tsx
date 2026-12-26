"use client";

import { useEffect } from "react";
import toast from "react-hot-toast";

const STORAGE_KEY = "ecocollect_auth_toast";

export function queueAuthToast(type: "success" | "error", message: string) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ type, message }));
  } catch {
    // ignore storage errors
  }
}

export default function AuthToastListener() {
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      sessionStorage.removeItem(STORAGE_KEY);

      const parsed = JSON.parse(raw) as {
        type?: "success" | "error";
        message?: string;
      };
      if (!parsed?.message) return;

      if (parsed.type === "error") {
        toast.error(parsed.message);
      } else {
        toast.success(parsed.message);
      }
    } catch {
      // ignore malformed storage value
    }
  }, []);

  return null;
}
