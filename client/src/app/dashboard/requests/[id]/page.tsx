"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import ConfirmDialog from "@/components/ConfirmDialog";
import RequestDetailsView from "@/components/RequestDetailsView";
import { PaymentBadge, StatusBadge } from "@/components/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
import type { RequestDetails } from "@/lib/types";

const CANCELLABLE = ["REQUESTED", "APPROVED", "SCHEDULED"];

export default function RequestDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [request, setRequest] = useState<RequestDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState(false);

  const fetchRequest = useCallback(async () => {
    return apiFetch<{ data: RequestDetails }>(`/api/requests/${id}`);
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

  // customer comes back from Stripe: the server asks Stripe if it was really paid
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const result = params.get("payment");
    if (!result) return;
    const sessionId = params.get("session_id");
    window.history.replaceState(null, "", window.location.pathname);

    if (result === "success" && sessionId) {
      apiFetch<{ paid: boolean }>("/api/payments/confirm", {
        method: "POST",
        body: JSON.stringify({ sessionId }),
      })
        .then((res) => {
          if (res.paid) toast.success("Payment completed successfully");
          else
            toast.error(
              "Payment could not be verified yet. Please refresh in a moment.",
            );
        })
        .catch((e) =>
          toast.error(e instanceof Error ? e.message : "Verification failed"),
        )
        .finally(() => {
          void reload();
        });
    } else if (result === "cancelled") {
      const timer = setTimeout(() => {
        toast("Payment was cancelled. You can try again.");
        void reload();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [reload]);

  async function handleCancel() {
    setCancelling(true);
    try {
      await apiFetch(`/api/requests/${id}/cancel`, { method: "PATCH" });
      toast.success("Request cancelled");
      setConfirmCancel(false);
      await reload();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not cancel request",
      );
    } finally {
      setCancelling(false);
    }
  }

  async function payNow() {
    setPaying(true);
    try {
      const res = await apiFetch<{ url: string }>("/api/payments/init", {
        method: "POST",
        body: JSON.stringify({ requestId: id }),
      });
      window.location.href = res.url;
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not start the payment",
      );
      setPaying(false);
    }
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
        <Link href="/dashboard/requests" className="btn btn-primary">
          Back to my requests
        </Link>
      </div>
    );
  }

  const canPay =
    request.status === "AWAITING_PAYMENT" && request.paymentStatus !== "PAID";

  return (
    <div className="space-y-4">
      <Link href="/dashboard/requests" className="btn btn-ghost btn-sm">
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
          {CANCELLABLE.includes(request.status) && (
            <button
              className="btn btn-outline btn-error btn-sm"
              onClick={() => setConfirmCancel(true)}
            >
              Cancel request
            </button>
          )}
        </div>
      </div>

      {canPay && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-box border border-primary/30 bg-primary/5 p-4">
          <div>
            <div className="font-semibold">
              Your waste was collected. Final fee:{" "}
              {formatMoney(request.finalFee)}
            </div>
            <div className="text-sm opacity-70">
              {request.paymentStatus === "FAILED"
                ? "Your last payment attempt failed. You can try again."
                : "Pay now to complete your request."}
            </div>
          </div>
          <button
            className="btn btn-primary"
            onClick={payNow}
            disabled={paying}
          >
            {paying ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              "Pay now"
            )}
          </button>
        </div>
      )}

      <RequestDetailsView request={request} />

      {confirmCancel && (
        <ConfirmDialog
          title="Cancel request"
          message="Are you sure you want to cancel this request? This cannot be undone."
          confirmLabel="Yes, cancel"
          loading={cancelling}
          onConfirm={handleCancel}
          onCancel={() => setConfirmCancel(false)}
        />
      )}
    </div>
  );
}
