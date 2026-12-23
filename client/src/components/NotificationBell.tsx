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

export function NotificationBell() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadNotifications = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const raw = await apiFetch<
        | {
            notifications?: NotificationItem[];
            unreadCount?: number;
            data?: {
              notifications?: NotificationItem[];
              unreadCount?: number;
            };
          }
        | NotificationItem[]
      >(NOTIFICATIONS_BASE);

      const payload = Array.isArray(raw)
        ? { notifications: raw, unreadCount: undefined }
        : (raw?.data ?? raw);

      const list = Array.isArray(payload?.notifications)
        ? payload.notifications
        : [];

      const computedUnread = list.filter(isItemUnread).length;
      const count =
        typeof payload?.unreadCount === "number"
          ? payload.unreadCount
          : computedUnread;

      setItems(list);
      setUnreadCount(count);
    } catch {
      // silent fail on header poll
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications(true);
    const timer = setInterval(() => loadNotifications(false), 30000);
    return () => clearInterval(timer);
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
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  async function handleMarkRead(item: NotificationItem) {
    if (isItemUnread(item)) {
      try {
        await apiFetch(`${NOTIFICATIONS_BASE}/${item._id}/read`, {
          method: "PATCH",
        });
        setItems((prev) =>
          prev.map((n) =>
            n._id === item._id ? { ...n, read: true, isRead: true } : n,
          ),
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {
        // ignore
      }
    }
    setOpen(false);
    if (item.link) {
      router.push(item.link);
    }
  }

  async function handleMarkAllRead() {
    try {
      await apiFetch(`${NOTIFICATIONS_BASE}/read-all`, { method: "PATCH" });
      setItems((prev) => prev.map((n) => ({ ...n, read: true, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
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
          if (next) loadNotifications(items.length === 0);
        }}
        aria-label={`Notifications (${unreadCount} unread)`}
        className="btn btn-ghost btn-circle relative border border-base-300 bg-base-100 overflow-visible"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span
            data-testid="notification-badge"
            className="pointer-events-none absolute -right-1 -top-1 z-10 flex h-5 min-w-5 items-center justify-center rounded-full bg-error px-1 text-[10px] font-bold leading-none text-error-content ring-2 ring-base-100"
          >
            {badgeLabel}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-lg">
          <div className="flex items-center justify-between border-b border-base-200 px-4 py-3">
            <span className="text-sm font-semibold">Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-base-200">
            {loading && items.length === 0 ? (
              <div className="p-4 text-xs opacity-70">Loading...</div>
            ) : items.length === 0 ? (
              <div className="p-6 text-center text-xs opacity-70">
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
                    className={`flex w-full flex-col gap-1 px-4 py-3 text-left transition hover:bg-base-200/70 ${
                      unread ? "bg-primary/5" : "bg-base-100"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold">
                        {item.title}
                      </span>
                      {unread && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                      )}
                    </div>
                    <p className="line-clamp-2 text-xs opacity-75">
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
