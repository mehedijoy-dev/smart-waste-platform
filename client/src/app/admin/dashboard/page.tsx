"use client";

import { ClipboardList, Layers, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import StatCard from "@/components/dashboard/StatCard";
import { apiFetch } from "@/lib/api";
import type { Pagination } from "@/lib/types";

interface ListResponse<T> {
  data: T[];
  pagination?: Pagination;
}

interface Counts {
  requests: number;
  operators: number;
  categories: number;
  areas: number;
}

export default function AdminDashboardPage() {
  const [counts, setCounts] = useState<Counts>({
    requests: 0,
    operators: 0,
    categories: 0,
    areas: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      apiFetch<ListResponse<unknown>>("/api/admin/requests?page=1&limit=1"),
      apiFetch<ListResponse<unknown>>("/api/admin/operators?page=1&limit=1"),
      apiFetch<ListResponse<unknown>>("/api/admin/categories?page=1&limit=1"),
      apiFetch<ListResponse<unknown>>("/api/admin/areas?page=1&limit=1"),
    ])
      .then(([reqRes, opRes, catRes, areaRes]) => {
        if (!active) return;
        const getTotal = (r: PromiseSettledResult<ListResponse<unknown>>) =>
          r.status === "fulfilled"
            ? (r.value.pagination?.total ?? r.value.data?.length ?? 0)
            : 0;

        setCounts({
          requests: getTotal(reqRes),
          operators: getTotal(opRes),
          categories: getTotal(catRes),
          areas: getTotal(areaRes),
        });
      })
      .catch((e) => {
        if (active) {
          toast.error(
            e instanceof Error ? e.message : "Failed to load admin overview",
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
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-24" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Admin dashboard</h1>
          <p className="text-sm opacity-70">
            Overview of collection requests, operators, categories, and areas.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/requests" className="btn btn-primary btn-sm">
            Manage requests
          </Link>
          <Link href="/admin/profile" className="btn btn-outline btn-sm">
            Profile
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link href="/admin/requests" className="block">
          <StatCard
            icon={ClipboardList}
            label="Collection requests"
            value={counts.requests}
          />
        </Link>
        <Link href="/admin/operators" className="block">
          <StatCard icon={Users} label="Operators" value={counts.operators} />
        </Link>
        <Link href="/admin/categories" className="block">
          <StatCard
            icon={Layers}
            label="Waste categories"
            value={counts.categories}
          />
        </Link>
        <Link href="/admin/areas" className="block">
          <StatCard icon={MapPin} label="Service areas" value={counts.areas} />
        </Link>
      </div>
    </div>
  );
}
