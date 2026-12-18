"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import ConfirmDialog from "@/components/ConfirmDialog";
import { PaymentBadge, StatusBadge } from "@/components/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
import type { RequestDetails } from "@/lib/types";

const FLOW = [
  { key: "REQUESTED", label: "Requested" },
  { key: "APPROVED", label: "Approved" },
  { key: "SCHEDULED", label: "Scheduled" },
  { key: "COLLECTED", label: "Collected" },
  { key: "AWAITING_PAYMENT", label: "Awaiting payment" },
  { key: "PAID", label: "Paid" },
  { key: "COMPLETED", label: "Completed" },
];
const CANCELLABLE = ["REQUESTED", "APPROVED", "SCHEDULED"];

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-box bg-base-100 p-4 shadow-sm sm:p-5">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {children}
    </div>
  );
}

function Row({ label, value }: { label: string; value?: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b border-base-200 py-2 text-sm last:border-0">
      <span className="opacity-70">{label}</span>
      <span className="text-right font-medium">{value || "-"}</span>
    </div>
  );
}

export default function RequestDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [request, setRequest] = useState<RequestDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<{ data: RequestDetails }>(
        `/api/requests/${id}`,
      );
      setRequest(res.data);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCancel() {
    setCancelling(true);
    try {
      await apiFetch(`/api/requests/${id}/cancel`, { method: "PATCH" });
      toast.success("Request cancelled");
      setConfirmCancel(false);
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not cancel request",
      );
    } finally {
      setCancelling(false);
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

  const currentIndex = FLOW.findIndex((s) => s.key === request.status);
  const totalActual = request.items.reduce(
    (sum, item) => sum + (item.actualWeight ?? 0),
    0,
  );
  const hasRecycling = request.items.some(
    (item) => item.recyclableWeight != null,
  );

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

      {request.status === "REJECTED" && (
        <div role="alert" className="alert alert-error">
          <span>
            Request rejected: {request.rejectionReason || "No reason provided"}
          </span>
        </div>
      )}
      {request.status === "CANCELLED" && (
        <div role="alert" className="alert alert-warning">
          <span>This request was cancelled.</span>
        </div>
      )}

      {currentIndex >= 0 && (
        <div className="rounded-box bg-base-100 p-4 shadow-sm">
          <ul className="steps steps-vertical w-full sm:steps-horizontal">
            {FLOW.map((step, i) => (
              <li
                key={step.key}
                className={`step ${i <= currentIndex ? "step-primary" : ""}`}
              >
                {step.label}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Pickup information">
          <Row label="Address" value={request.address} />
          <Row
            label="Area"
            value={
              request.area ? `${request.area.name}, ${request.area.city}` : ""
            }
          />
          <Row
            label="Preferred date"
            value={formatDate(request.preferredDate)}
          />
          <Row label="Preferred time" value={request.preferredTimeSlot} />
          <Row
            label="Scheduled pickup"
            value={
              request.scheduledDate
                ? `${formatDate(request.scheduledDate)}, ${request.scheduledTimeSlot ?? ""}`
                : ""
            }
          />
          <Row label="Instructions" value={request.instructions} />
        </Card>

        <Card title="Operator and fee">
          <Row label="Assigned operator" value={request.operator?.name} />
          <Row label="Operator phone" value={request.operator?.phone} />
          <Row
            label="Estimated fee"
            value={formatMoney(request.estimatedFee)}
          />
          <Row
            label="Final fee"
            value={
              request.finalFee != null
                ? formatMoney(request.finalFee)
                : "Not calculated yet"
            }
          />
          <Row
            label="Payment status"
            value={<PaymentBadge status={request.paymentStatus} />}
          />
          <Row
            label="Total collected weight"
            value={totalActual ? `${totalActual} kg` : ""}
          />
        </Card>
      </div>

      <Card title="Waste categories">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Estimated</th>
                <th>Actual</th>
                <th>Unit price</th>
              </tr>
            </thead>
            <tbody>
              {request.items.map((item, i) => (
                <tr key={i}>
                  <td>
                    <div className="flex items-center gap-3">
                      {item.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.image}
                          alt={item.categoryName}
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                      )}
                      <div>
                        <div className="font-medium">{item.categoryName}</div>
                        {item.description && (
                          <div className="text-xs opacity-70">
                            {item.description}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>{item.estimatedWeight} kg</td>
                  <td>
                    {item.actualWeight != null
                      ? `${item.actualWeight} kg`
                      : "-"}
                  </td>
                  <td>৳{item.pricePerKg}/kg</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {(request.collectionDate ||
        request.collectionNotes ||
        request.collectionProof) && (
        <Card title="Collection details">
          <Row
            label="Collected on"
            value={formatDate(request.collectionDate)}
          />
          <Row label="Notes" value={request.collectionNotes} />
          {request.collectionProof && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={request.collectionProof}
              alt="Collection proof"
              className="mt-3 h-40 rounded-box object-cover"
            />
          )}
        </Card>
      )}

      {hasRecycling && (
        <Card title="Recycling summary">
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Collected</th>
                  <th>Recyclable</th>
                  <th>Non-recyclable</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {request.items.map((item, i) => (
                  <tr key={i}>
                    <td>{item.categoryName}</td>
                    <td>{item.actualWeight ?? "-"} kg</td>
                    <td>{item.recyclableWeight ?? "-"} kg</td>
                    <td>{item.nonRecyclableWeight ?? "-"} kg</td>
                    <td>
                      <span className="badge badge-outline">
                        {item.processingStatus ?? "PENDING"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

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
