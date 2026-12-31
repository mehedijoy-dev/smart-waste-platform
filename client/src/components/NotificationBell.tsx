"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  link?: string;
  read?: boolean;
  isRead?: boolean;
  createdAt?: string;
}

const NOTIFICATIONS_BASE = "/api/notifications";

function isItemUnread(item: NotificationItem): boolean {
  return !(item.read ?? item.isRead ?? false);
}

function extractList(raw: unknown): NotificationItem[] {
  if (Array.isArray(raw)) return raw as NotificationItem[];
  if (raw && typeof raw === "object") {
    const obj = raw as {
      notifications?: unknown;
      data?: unknown;
    };
    if (Array.isArray(obj.notifications)) {
      return obj.notifications as NotificationItem[];
    }
    if (Array.isArray(obj.data)) {
      return obj.data as NotificationItem[];
    }
    if (obj.data && typeof obj.data === "object") {
      const nested = (obj.data as { notifications?: unknown }).notifications;
      if (Array.isArray(nested)) return nested as NotificationItem[];
    }
  }
  return [];
}

function extractUnreadCount(
  raw: unknown,
  fallbackList: NotificationItem[],
): number {
  if (raw && typeof raw === "object") {
    const obj = raw as {
      unreadCount?: unknown;
      data?: { unreadCount?: unknown };
    };
    if (typeof obj.unreadCount === "number") return obj.unreadCount;
    if (obj.data && typeof obj.data.unreadCount === "number") {
      return obj.data.unreadCount;
    }
  }
  return fallbackList.filter(isItemUnread).length;
}

export function NotificationBell() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const reqIdRef = useRef(0);

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadNotifications = useCallback(async (showSpinner = false) => {
    const reqId = ++reqIdRef.current;
    if (showSpinner) {
      await Promise.resolve();
      if (reqId !== reqIdRef.current) return;
      setLoading(true);
    }

    try {
      const raw = await apiFetch<unknown>(NOTIFICATIONS_BASE);
      if (reqId !== reqIdRef.current) return;

      const list = extractList(raw);
      const count = extractUnreadCount(raw, list);

      setItems(list);
      setUnreadCount(count);
    } catch {
      // silent fail on header poll
    } finally {
      if (showSpinner && reqId === reqIdRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const runPoll = (showSpinner: boolean) => {
      if (!active) return;
      void loadNotifications(showSpinner);
    };

    const initialTimer = setTimeout(() => {
      runPoll(true);
    }, 0);

    const timer = setInterval(() => {
      if (document.visibilityState === "visible") {
        runPoll(false);
      }
    }, 30000);

    return () => {
      active = false;
      clearTimeout(initialTimer);
      clearInterval(timer);
    };
  }, [loadNotifications]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  async function handleMarkRead(item: NotificationItem) {
    const wasUnread = isItemUnread(item);
    setOpen(false);

    if (wasUnread) {
      const prevItems = items;
      const prevCount = unreadCount;

      setItems((prev) =>
        prev.map((n) =>
          n._id === item._id ? { ...n, read: true, isRead: true } : n,
        ),
      );
      setUnreadCount((c) => Math.max(0, c - 1));

      try {
        await apiFetch(`${NOTIFICATIONS_BASE}/${item._id}/read`, {
          method: "PATCH",
        });
      } catch {
        setItems(prevItems);
        setUnreadCount(prevCount);
      }
    }

    if (item.link) {
      router.push(item.link);
    }
  }

  async function handleMarkAllRead() {
    const prevItems = items;
    const prevCount = unreadCount;

    setItems((prev) => prev.map((n) => ({ ...n, read: true, isRead: true })));
    setUnreadCount(0);

    try {
      await apiFetch(`${NOTIFICATIONS_BASE}/read-all`, { method: "PATCH" });
    } catch {
      setItems(prevItems);
      setUnreadCount(prevCount);
    }
  }

  const badgeLabel = unreadCount > 99 ? "99+" : String(unreadCount);

  return (
    <div ref={containerRef} className="relative inline-flex">
      <button
        type="button"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) void loadNotifications(items.length === 0);
        }}
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#26382B] bg-[#111C14] text-white transition hover:border-[#A3E635]/60 hover:bg-[#16241A]"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span
            data-testid="notification-badge"
            className="pointer-events-none absolute -top-1 -right-1 z-10 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-[#0B120D]"
          >
            {badgeLabel}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-[#1F3124] bg-[#0B120D] text-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#1F3124] px-4 py-3">
            <span className="text-sm font-semibold">Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#A3E635] hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 divide-y divide-[#1F3124]/70 overflow-y-auto">
            {loading && items.length === 0 ? (
              <div className="p-4 text-xs text-white/60">Loading...</div>
            ) : items.length === 0 ? (
              <div className="p-6 text-center text-xs text-white/60">
                No notifications yet.
              </div>
            ) : (
              items.map((item) => {
                const unread = isItemUnread(item);
                return (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => handleMarkRead(item)}
                    className={`flex w-full flex-col gap-1 px-4 py-3 text-left transition hover:bg-[#111C14] ${
                      unread ? "bg-[#A3E635]/[0.06]" : "bg-[#0B120D]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">
                        {item.title}
                      </span>
                      {unread && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-[#A3E635]" />
                      )}
                    </div>
                    <p className="line-clamp-2 text-xs text-white/70">
                      {item.message}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
