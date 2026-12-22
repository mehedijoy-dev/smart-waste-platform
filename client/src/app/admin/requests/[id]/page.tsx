"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import AssignOperatorModal from "@/components/admin/AssignOperatorModal";
import RejectModal from "@/components/admin/RejectModal";
import ConfirmDialog from "@/components/ConfirmDialog";
import RequestDetailsView from "@/components/RequestDetailsView";
import { PaymentBadge, StatusBadge } from "@/components/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { RequestDetails } from "@/lib/types";

const BEFORE_COLLECTION = ["REQUESTED", "APPROVED", "SCHEDULED"];

export default function AdminRequestDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [request, setRequest] = useState<RequestDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [action, setAction] = useState<"assign" | "reject" | "cancel" | null>(
    null,
  );
  const [cancelling, setCancelling] = useState(false);

  const fetchRequest = useCallback(async () => {
    return apiFetch<{ data: RequestDetails }>(`/api/admin/requests/${id}`);
  }, [id]);

  const reload = useCallback(async () => {
    try {
      const res = await fetchRequest();
      setRequest(res.data);
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [fetchRequest]);

  useEffect(() => {
    let active = true;
    fetchRequest()
      .then((res) => {
        if (!active) return;
        setRequest(res.data);
        setFailed(false);
      })
      .catch(() => {
        if (!active) return;
        setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchRequest]);

  async function handleCancel() {
    setCancelling(true);
    try {
      await apiFetch(`/api/admin/requests/${id}/cancel`, { method: "PATCH" });
      toast.success("Request cancelled");
      setAction(null);
      await reload();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not cancel request",
      );
    } finally {
      setCancelling(false);
    }
  }

  function done() {
    setAction(null);
    void reload();
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-10 w-72" />
        <div className="skeleton h-20 w-full" />
        <div className="skeleton h-64 w-full" />
      </div>
    );
  }

  if (failed || !request) {
    return (
      <div className="rounded-box bg-base-100 p-8 text-center">
        <p className="mb-4">Request not found or could not be loaded.</p>
        <Link href="/admin/requests" className="btn btn-primary">
          Back to requests
        </Link>
      </div>
    );
  }

  const canChange = BEFORE_COLLECTION.includes(request.status);

  return (
    <div className="space-y-4">
      <Link href="/admin/requests" className="btn btn-ghost btn-sm">
        <ArrowLeft size={16} /> Back
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{request.requestNumber}</h1>
          <p className="text-sm opacity-70">
            Submitted on {formatDate(request.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={request.status} />
          <PaymentBadge status={request.paymentStatus} />
        </div>
      </div>

      {canChange && (
        <div className="flex flex-wrap gap-2">
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setAction("assign")}
          >
            {request.status === "REQUESTED"
              ? "Approve and assign operator"
              : "Reassign operator"}
          </button>
          <button
            className="btn btn-outline btn-error btn-sm"
            onClick={() => setAction("reject")}
          >
            Reject
          </button>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setAction("cancel")}
          >
            Cancel request
          </button>
        </div>
      )}

      <RequestDetailsView request={request} showCustomer />

      {action === "assign" && (
        <AssignOperatorModal
          requestId={request._id}
          isReassign={request.status !== "REQUESTED"}
          onClose={() => setAction(null)}
          onDone={done}
        />
      )}
      {action === "reject" && (
        <RejectModal
          requestId={request._id}
          onClose={() => setAction(null)}
          onDone={done}
        />
      )}
      {action === "cancel" && (
        <ConfirmDialog
          title="Cancel request"
          message="Cancel this request? The customer and the assigned operator will be notified."
          confirmLabel="Yes, cancel"
          loading={cancelling}
          onConfirm={handleCancel}
          onCancel={() => setAction(null)}
        />
      )}
    </div>
  );
}
