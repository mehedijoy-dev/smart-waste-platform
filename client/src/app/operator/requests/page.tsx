"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { StatusBadge, statusLabel } from "@/components/StatusBadge";
import { apiFetch } from "@/lib/api";
import { REQUEST_STATUSES } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import type { OperatorRequestSummary, Pagination } from "@/lib/types";

interface ListResponse {
  data: OperatorRequestSummary[];
  pagination: Pagination;
}

export default function OperatorRequestsPage() {
  const [requests, setRequests] = useState<OperatorRequestSummary[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("pickup");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchRequests = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(page),
      limit: "8",
      sort,
    });
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    return apiFetch<ListResponse>(`/api/operator/requests?${params}`);
  }, [page, search, status, sort]);

  useEffect(() => {
    let active = true;
    fetchRequests()
      .then((res) => {
        if (!active) return;
        setRequests(res.data);
        setPagination(res.pagination);
      })
      .catch((error) => {
        if (!active) return;
        toast.error(
          error instanceof Error ? error.message : "Failed to load requests",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchRequests]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My assigned requests</h1>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="input w-full sm:col-span-2">
          <Search size={16} className="opacity-60" />
          <input
            type="search"
            placeholder="Request number or customer"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </label>
        <select
          className="select w-full"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          {REQUEST_STATUSES.map((s) => (
            <option key={s} value={s}>
              {statusLabel(s)}
            </option>
          ))}
        </select>
        <select
          className="select w-full"
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
        >
          <option value="pickup">Pickup date (soonest)</option>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100">
        <table className="table">
          <thead>
            <tr>
              <th>Request</th>
              <th>Customer</th>
              <th>Pickup address</th>
              <th>Preferred date</th>
              <th>Waste (estimated)</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td colSpan={7}>
                    <div className="skeleton h-10 w-full" />
                  </td>
                </tr>
              ))
            ) : requests.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center opacity-70">
                  No assigned requests found.
                </td>
              </tr>
            ) : (
              requests.map((request) => (
                <tr key={request._id}>
                  <td className="whitespace-nowrap font-semibold">
                    {request.requestNumber}
                  </td>
                  <td>{request.customerName}</td>
                  <td className="max-w-48 truncate">{request.address}</td>
                  <td className="whitespace-nowrap">
                    {formatDate(request.preferredDate)}
                    <span className="block text-xs opacity-60">
                      {request.preferredTimeSlot}
                    </span>
                  </td>
                  <td className="text-sm">
                    {request.items
                      .map((i) => `${i.categoryName} ${i.estimatedWeight}kg`)
                      .join(", ")}
                  </td>
                  <td>
                    <StatusBadge status={request.status} />
                  </td>
                  <td>
                    <Link
                      href={`/operator/requests/${request._id}`}
                      className="btn btn-sm btn-outline"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && pagination.total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <span className="opacity-70">{pagination.total} requests</span>
          <div className="join">
            <button
              className="btn join-item btn-sm"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Prev
            </button>
            <button className="btn join-item btn-sm no-animation">
              Page {pagination.page} of {pagination.totalPages}
            </button>
            <button
              className="btn join-item btn-sm"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
