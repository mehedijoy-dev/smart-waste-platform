"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  PaymentBadge,
  StatusBadge,
  statusLabel,
} from "@/components/StatusBadge";
import { apiFetch } from "@/lib/api";
import { PAYMENT_STATUSES, REQUEST_STATUSES } from "@/lib/constants";
import { formatDate, formatMoney } from "@/lib/format";
import type { AdminRequestSummary, Pagination } from "@/lib/types";

interface ListResponse {
  data: AdminRequestSummary[];
  pagination: Pagination;
}

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<AdminRequestSummary[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [sort, setSort] = useState("newest");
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
    if (paymentStatus) params.set("paymentStatus", paymentStatus);
    return apiFetch<ListResponse>(`/api/admin/requests?${params}`);
  }, [page, search, status, paymentStatus, sort]);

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
      <h1 className="text-2xl font-bold">Collection requests</h1>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="input w-full">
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
          <option value="">All request statuses</option>
          {REQUEST_STATUSES.map((s) => (
            <option key={s} value={s}>
              {statusLabel(s)}
            </option>
          ))}
        </select>
        <select
          className="select w-full"
          value={paymentStatus}
          onChange={(e) => {
            setPaymentStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All payment statuses</option>
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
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
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="fee-high">Fee: high to low</option>
          <option value="fee-low">Fee: low to high</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100">
        <table className="table">
          <thead>
            <tr>
              <th>Request</th>
              <th>Customer</th>
              <th>Pickup date</th>
              <th>Operator</th>
              <th>Fee</th>
              <th>Status</th>
              <th>Payment</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td colSpan={8}>
                    <div className="skeleton h-10 w-full" />
                  </td>
                </tr>
              ))
            ) : requests.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center opacity-70">
                  No requests found.
                </td>
              </tr>
            ) : (
              requests.map((request) => (
                <tr key={request._id}>
                  <td className="whitespace-nowrap font-semibold">
                    {request.requestNumber}
                  </td>
                  <td>
                    {request.customerName}
                    <span className="block max-w-40 truncate text-xs opacity-60">
                      {request.items
                        .map((item) => item.categoryName)
                        .join(", ")}
                    </span>
                  </td>
                  <td className="whitespace-nowrap">
                    {formatDate(request.preferredDate)}
                  </td>
                  <td>
                    {request.operatorName || (
                      <span className="opacity-50">Not assigned</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap">
                    {formatMoney(request.finalFee ?? request.estimatedFee)}
                  </td>
                  <td>
                    <StatusBadge status={request.status} />
                  </td>
                  <td>
                    <PaymentBadge status={request.paymentStatus} />
                  </td>
                  <td>
                    <Link
                      href={`/admin/requests/${request._id}`}
                      className="btn btn-sm btn-outline"
                    >
                      View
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
