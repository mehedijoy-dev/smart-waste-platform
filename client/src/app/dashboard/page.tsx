"use client";

import {
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  type LucideIcon,
  Scale,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { PaymentBadge, StatusBadge } from "@/components/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
import type { RequestSummary } from "@/lib/types";

interface Summary {
  total: number;
  pending: number;
  scheduled: number;
  completed: number;
  collectedWeight: number;
  totalPaid: number;
  statusCounts: { status: string; count: number }[];
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex items-center gap-4 rounded-box bg-base-100 p-4 shadow-sm">
      <div className="rounded-lg bg-primary/10 p-3 text-primary">
        <Icon size={22} />
      </div>
      <div>
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-sm opacity-70">{label}</div>
      </div>
    </div>
  );
}

export default function CustomerDashboard() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [recent, setRecent] = useState<RequestSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<{ data: Summary }>("/api/requests/summary"),
      apiFetch<{ data: RequestSummary[] }>("/api/requests?limit=5"),
    ])
      .then(([s, r]) => {
        setSummary(s.data);
        setRecent(r.data);
      })
      .catch((e) =>
        toast.error(
          e instanceof Error ? e.message : "Failed to load dashboard",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading || !summary) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-9 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="skeleton h-24" />
          ))}
        </div>
        <div className="skeleton h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Link href="/dashboard/request-pickup" className="btn btn-primary">
          Request waste pickup
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          icon={ClipboardList}
          label="Total requests"
          value={summary.total}
        />
        <StatCard
          icon={Clock}
          label="Pending requests"
          value={summary.pending}
        />
        <StatCard
          icon={CalendarCheck}
          label="Scheduled pickups"
          value={summary.scheduled}
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed collections"
          value={summary.completed}
        />
        <StatCard
          icon={Scale}
          label="Total waste collected"
          value={`${summary.collectedWeight} kg`}
        />
        <StatCard
          icon={Wallet}
          label="Total amount paid"
          value={formatMoney(summary.totalPaid)}
        />
      </div>

      <div className="rounded-box bg-base-100 p-4 shadow-sm sm:p-5">
        <h2 className="mb-3 font-semibold">Request status overview</h2>
        {summary.statusCounts.length === 0 ? (
          <p className="text-sm opacity-70">
            You have not made any requests yet.
          </p>
        ) : (
          <div className="flex flex-wrap gap-4">
            {summary.statusCounts.map((item) => (
              <div key={item.status} className="flex items-center gap-2">
                <StatusBadge status={item.status} />
                <span className="font-semibold">{item.count}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-box bg-base-100 p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Recent requests</h2>
          <Link
            href="/dashboard/requests"
            className="link link-primary text-sm"
          >
            View all
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="text-sm opacity-70">
            No requests yet. Create your first pickup request.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Request</th>
                  <th>Pickup date</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {recent.map((request) => (
                  <tr key={request._id}>
                    <td className="font-semibold whitespace-nowrap">
                      {request.requestNumber}
                    </td>
                    <td className="whitespace-nowrap">
                      {formatDate(request.preferredDate)}
                    </td>
                    <td>
                      <StatusBadge status={request.status} />
                    </td>
                    <td>
                      <PaymentBadge status={request.paymentStatus} />
                    </td>
                    <td>
                      <Link
                        href={`/dashboard/requests/${request._id}`}
                        className="btn btn-sm btn-outline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
