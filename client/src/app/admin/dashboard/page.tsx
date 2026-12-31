"use client";

import {
  ClipboardList,
  Coins,
  Layers,
  MapPin,
  Recycle,
  Truck,
  UserCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import StatCard from "@/components/dashboard/StatCard";
import { apiFetch } from "@/lib/api";

interface AnalyticsResponse {
  summary: {
    totalCustomers: number;
    totalOperators: number;
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedRequests: number;
    totalWasteCollected: number;
    totalRecycledWaste: number;
    totalRevenue: number;
  };
  monthlyStats: { month: string; requests: number; revenue: number }[];
  categoryStats: { name: string; weight: number; recyclable: number }[];
  recyclingComparison: { name: string; value: number }[];
  statusStats: { status: string; count: number }[];
  areaStats: { area: string; count: number }[];
  centerStats: { center: string; processedWeight: number }[];
}

const PIE_COLORS = ["#A3E635", "#111C14", "#65A30D", "#3F6212", "#84CC16"];

export default function AdminDashboardPage() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<AnalyticsResponse>("/api/admin/analytics")
      .then((res) => {
        if (active) setData(res);
      })
      .catch((e) => {
        if (active) {
          toast.error(
            e instanceof Error ? e.message : "Failed to load admin analytics",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-9 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="skeleton h-24" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="skeleton h-72" />
          <div className="skeleton h-72" />
        </div>
      </div>
    );
  }

  const s = data?.summary;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Admin dashboard</h1>
          <p className="text-sm opacity-70">
            Live MongoDB aggregation overview for requests, revenue, and
            recycling.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/requests" className="btn btn-primary btn-sm">
            Manage requests
          </Link>
          <Link href="/admin/categories" className="btn btn-outline btn-sm">
            Categories
          </Link>
          <Link href="/admin/operators" className="btn btn-outline btn-sm">
            Operators
          </Link>
          <Link href="/admin/areas" className="btn btn-outline btn-sm">
            Areas
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          icon={Users}
          label="Customers"
          value={s?.totalCustomers ?? 0}
        />
        <StatCard
          icon={UserCheck}
          label="Operators"
          value={s?.totalOperators ?? 0}
        />
        <StatCard
          icon={ClipboardList}
          label="Total requests"
          value={s?.totalRequests ?? 0}
        />
        <StatCard
          icon={Layers}
          label="Pending"
          value={s?.pendingRequests ?? 0}
        />
        <StatCard
          icon={Truck}
          label="Scheduled"
          value={s?.scheduledPickups ?? 0}
        />
        <StatCard
          icon={ClipboardList}
          label="Completed"
          value={s?.completedRequests ?? 0}
        />
        <StatCard
          icon={Layers}
          label="Waste collected (kg)"
          value={s?.totalWasteCollected ?? 0}
        />
        <StatCard
          icon={Recycle}
          label="Recycled (kg)"
          value={s?.totalRecycledWaste ?? 0}
        />
        <StatCard
          icon={Coins}
          label="Total revenue"
          value={s?.totalRevenue ?? 0}
        />
        <Link href="/admin/areas" className="block">
          <StatCard
            icon={MapPin}
            label="Active areas"
            value={data?.areaStats?.length ?? 0}
          />
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-base-300 bg-base-100 p-5">
          <h2 className="mb-3 text-base font-bold">
            Monthly requests & revenue
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.monthlyStats ?? []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis
                  yAxisId="left"
                  orientation="left"
                  fontSize={12}
                  allowDecimals={false}
                />
                <YAxis yAxisId="right" orientation="right" fontSize={12} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  yAxisId="left"
                  dataKey="requests"
                  name="Requests"
                  fill="#111C14"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  yAxisId="right"
                  dataKey="revenue"
                  name="Revenue"
                  fill="#A3E635"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-base-300 bg-base-100 p-5">
          <h2 className="mb-3 text-base font-bold">Waste by category (kg)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.categoryStats ?? []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="weight"
                  name="Total weight (kg)"
                  fill="#65A30D"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-base-300 bg-base-100 p-5">
          <h2 className="mb-3 text-base font-bold">Recycled vs Non-recycled</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.recyclingComparison ?? []}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={82}
                  labelLine
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {(data?.recyclingComparison ?? []).map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={PIE_COLORS[idx % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-base-300 bg-base-100 p-5">
          <h2 className="mb-3 text-base font-bold">
            Request status distribution
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data?.statusStats ?? []}
                margin={{ bottom: 36, right: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis
                  dataKey="status"
                  fontSize={10}
                  interval={0}
                  angle={-25}
                  textAnchor="end"
                  height={56}
                  tickFormatter={(v: string) => v.replaceAll("_", " ")}
                />
                <YAxis fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="count"
                  name="Requests"
                  fill="#A3E635"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-base-300 bg-base-100 p-5">
          <h2 className="mb-3 text-base font-bold">Area-wise requests</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.areaStats ?? []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="area" fontSize={11} />
                <YAxis fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="count"
                  name="Requests"
                  fill="#111C14"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-base-300 bg-base-100 p-5">
          <h2 className="mb-3 text-base font-bold">
            Recycling center performance (kg)
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.centerStats ?? []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="center" fontSize={11} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar
                  dataKey="processedWeight"
                  name="Processed (kg)"
                  fill="#65A30D"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
