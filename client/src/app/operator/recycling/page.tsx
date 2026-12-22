"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import ConfirmDialog from "@/components/ConfirmDialog";
import RecyclingItemForm from "@/components/operator/RecyclingItemForm";
import { StatusBadge } from "@/components/StatusBadge";
import { apiFetch } from "@/lib/api";
import type {
  Pagination,
  RecyclingCenterOption,
  RecyclingRequest,
} from "@/lib/types";

interface ListResponse {
  data: RecyclingRequest[];
  pagination: Pagination;
}

export default function OperatorRecyclingPage() {
  const [view, setView] = useState<"PAID" | "COMPLETED">("PAID");
  const [requests, setRequests] = useState<RecyclingRequest[]>([]);
  const [centers, setCenters] = useState<RecyclingCenterOption[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [toComplete, setToComplete] = useState<RecyclingRequest | null>(null);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<{ data: RecyclingCenterOption[] }>(
      "/api/operator/recycling/centers",
    )
      .then((res) => {
        if (active) setCenters(res.data);
      })
      .catch(() => {
        if (active) setCenters([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchRecycling = useCallback(async () => {
    return apiFetch<ListResponse>(
      `/api/operator/recycling?status=${view}&page=${page}&limit=5`,
    );
  }, [view, page]);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchRecycling();
      setRequests(res.data);
      setPagination(res.pagination);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load requests",
      );
    } finally {
      setLoading(false);
    }
  }, [fetchRecycling]);

  useEffect(() => {
    let active = true;
    fetchRecycling()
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
  }, [fetchRecycling]);

  async function complete() {
    if (!toComplete) return;
    setCompleting(true);
    try {
      await apiFetch(`/api/operator/recycling/${toComplete._id}/complete`, {
        method: "PATCH",
      });
      toast.success("Request marked as completed");
      setToComplete(null);
      await reload();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not complete request",
      );
    } finally {
      setCompleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Waste sorting and recycling</h1>

      <div role="tablist" className="tabs tabs-box w-fit">
        {(["PAID", "COMPLETED"] as const).map((tab) => (
          <button
            key={tab}
            role="tab"
            className={`tab ${view === tab ? "tab-active" : ""}`}
            onClick={() => {
              setView(tab);
              setPage(1);
            }}
          >
            {tab === "PAID" ? "Awaiting recycling" : "Completed"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="skeleton h-48 w-full" />
          <div className="skeleton h-48 w-full" />
        </div>
      ) : requests.length === 0 ? (
        <div className="rounded-box bg-base-100 p-10 text-center opacity-70">
          {view === "PAID"
            ? "No paid requests are waiting for recycling."
            : "No completed requests yet."}
        </div>
      ) : (
        requests.map((request) => {
          const allProcessed = request.items.every(
            (i) => i.processingStatus === "PROCESSED",
          );
          return (
            <div
              key={request._id}
              className="space-y-3 rounded-box bg-base-100 p-4 shadow-sm sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-bold">{request.requestNumber}</div>
                  <div className="text-sm opacity-70">
                    Customer: {request.customerName}
                  </div>
                </div>
                <StatusBadge status={request.status} />
              </div>

              {request.items.map((item) => (
                <RecyclingItemForm
                  key={item._id}
                  requestId={request._id}
                  item={item}
                  centers={centers}
                  disabled={request.status === "COMPLETED"}
                  onSaved={reload}
                />
              ))}

              {request.status === "PAID" && (
                <div className="flex justify-end">
                  <button
                    className="btn btn-success"
                    disabled={!allProcessed}
                    onClick={() => setToComplete(request)}
                  >
                    Mark request as completed
                  </button>
                </div>
              )}
            </div>
          );
        })
      )}

      {pagination && pagination.totalPages > 1 && (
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
      )}

      {toComplete && (
        <ConfirmDialog
          title="Complete request"
          message={`Mark ${toComplete.requestNumber} as completed? The customer will be notified.`}
          confirmLabel="Complete"
          loading={completing}
          onConfirm={complete}
          onCancel={() => setToComplete(null)}
        />
      )}
    </div>
  );
}
