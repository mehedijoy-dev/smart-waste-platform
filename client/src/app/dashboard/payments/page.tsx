"use client";

import { Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { PaymentBadge } from "@/components/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
import type { Pagination } from "@/lib/types";

interface PaymentRecord {
  _id: string;
  transactionId: string;
  requestNumber: string;
  request: string;
  amount: number;
  method?: string;
  status: string;
  valId?: string;
  paidAt?: string;
  createdAt: string;
}

interface ListResponse {
  data: PaymentRecord[];
  pagination: Pagination;
}

function formatDateTime(value?: string) {
  return value
    ? new Date(value).toLocaleString("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "-";
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<PaymentRecord | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchPayments = useCallback(async () => {
    const params = new URLSearchParams({ page: String(page), limit: "8" });
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    return apiFetch<ListResponse>(`/api/payments?${params}`);
  }, [page, search, status]);

  useEffect(() => {
    let active = true;
    fetchPayments()
      .then((res) => {
        if (!active) return;
        setPayments(res.data);
        setPagination(res.pagination);
      })
      .catch((error) => {
        if (!active) return;
        toast.error(
          error instanceof Error ? error.message : "Failed to load payments",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchPayments]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Payment history</h1>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="input w-full sm:col-span-2">
          <Search size={16} className="opacity-60" />
          <input
            type="search"
            placeholder="Request or transaction ID"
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
          <option value="PAID">Paid</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100">
        <table className="table">
          <thead>
            <tr>
              <th>Request</th>
              <th>Transaction ID</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Date</th>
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
            ) : payments.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center opacity-70">
                  No payments found.
                </td>
              </tr>
            ) : (
              payments.map((payment) => (
                <tr key={payment._id}>
                  <td className="whitespace-nowrap font-semibold">
                    {payment.requestNumber}
                  </td>
                  <td className="whitespace-nowrap text-xs">
                    {payment.transactionId}
                  </td>
                  <td className="whitespace-nowrap">
                    {formatMoney(payment.amount)}
                  </td>
                  <td>{payment.method || "-"}</td>
                  <td className="whitespace-nowrap">
                    {formatDate(payment.paidAt ?? payment.createdAt)}
                  </td>
                  <td>
                    <PaymentBadge status={payment.status} />
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-outline"
                      onClick={() => setSelected(payment)}
                    >
                      View details
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && pagination.total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <span className="opacity-70">{pagination.total} transactions</span>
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

      {selected && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="text-lg font-bold">Transaction details</h3>
            <div className="mt-4 space-y-2 text-sm">
              {[
                ["Request number", selected.requestNumber],
                ["Transaction ID", selected.transactionId],
                ["Amount", formatMoney(selected.amount)],
                ["Payment method", selected.method || "-"],
                ["Stripe session", selected.valId || "-"],
                ["Created", formatDateTime(selected.createdAt)],
                ["Paid at", formatDateTime(selected.paidAt)],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-base-200 pb-2"
                >
                  <span className="opacity-70">{label}</span>
                  <span className="break-all text-right font-medium">
                    {value}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between pt-1">
                <span className="opacity-70">Status</span>
                <PaymentBadge status={selected.status} />
              </div>
            </div>
            <div className="modal-action">
              <button className="btn" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
