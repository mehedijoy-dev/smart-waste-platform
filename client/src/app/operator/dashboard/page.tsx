"use client";

import {
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  PackageCheck,
  Scale,
  Truck,
} from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import StatCard from "@/components/dashboard/StatCard";
import { statusLabel } from "@/components/StatusBadge";
import { apiFetch } from "@/lib/api";

interface Summary {
  total: number;
  newAssigned: number;
  scheduled: number;
  collected: number;
  completed: number;
  collectedWeight: number;
  statusCounts: { status: string; count: number }[];
  categoryWeights: { name: string; weight: number }[];
}

const COLORS = [
  "#1d4ed8",
  "#facc15",
  "#0f2557",
  "#16a34a",
  "#f97316",
  "#0369a1",
];

export default function OperatorDashboard() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: Summary }>("/api/operator/requests/summary")
      .then((res) => setSummary(res.data))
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
        <div className="skeleton h-72 w-full" />
      </div>
    );
  }

  const statusData = summary.statusCounts.map((s) => ({
    name: statusLabel(s.status),
    count: s.count,
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Operator dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          icon={ClipboardList}
          label="Total assigned requests"
          value={summary.total}
        />
        <StatCard
          icon={Truck}
          label="New assigned requests"
          value={summary.newAssigned}
        />
        <StatCard
          icon={CalendarCheck}
          label="Scheduled pickups"
          value={summary.scheduled}
        />
        <StatCard
          icon={PackageCheck}
          label="Collected requests"
          value={summary.collected}
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed requests"
          value={summary.completed}
        />
        <StatCard
          icon={Scale}
          label="Total collected weight"
          value={`${summary.collectedWeight} kg`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-box bg-base-100 p-4 shadow-sm sm:p-5">
          <h2 className="mb-3 font-semibold">Collection statistics</h2>
          {statusData.length === 0 ? (
            <p className="py-10 text-center text-sm opacity-70">No data yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#1d4ed8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-box bg-base-100 p-4 shadow-sm sm:p-5">
          <h2 className="mb-3 font-semibold">
            Collected waste by category (kg)
          </h2>
          {summary.categoryWeights.length === 0 ? (
            <p className="py-10 text-center text-sm opacity-70">
              No collections recorded yet.
            </p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={summary.categoryWeights}
                    dataKey="weight"
                    nameKey="name"
                    outerRadius={90}
                    label
                  >
                    {summary.categoryWeights.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
