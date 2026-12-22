"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import ConfirmDialog from "@/components/ConfirmDialog";
import ImageUpload from "@/components/ImageUpload";
import RequestDetailsView from "@/components/RequestDetailsView";
import { PaymentBadge, StatusBadge } from "@/components/StatusBadge";
import { apiFetch } from "@/lib/api";
import { TIME_SLOTS } from "@/lib/constants";
import { formatDate, formatMoney } from "@/lib/format";
import type { RequestDetails } from "@/lib/types";
import { todayLocal } from "@/lib/utils";

export default function OperatorRequestPage() {
  const { id } = useParams<{ id: string }>();
  const [request, setRequest] = useState<RequestDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [savingSchedule, setSavingSchedule] = useState(false);

  const [weights, setWeights] = useState<Record<string, string>>({});
  const [proof, setProof] = useState("");
  const [notes, setNotes] = useState("");
  const [confirmCollect, setConfirmCollect] = useState(false);
  const [collecting, setCollecting] = useState(false);

  const fetchRequest = useCallback(async () => {
    return apiFetch<{ data: RequestDetails }>(`/api/operator/requests/${id}`);
  }, [id]);

  const reload = useCallback(async () => {
    try {
      const res = await fetchRequest();
      setRequest(res.data);
      setDate((res.data.scheduledDate ?? res.data.preferredDate).slice(0, 10));
      setSlot(res.data.scheduledTimeSlot ?? res.data.preferredTimeSlot);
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
        setDate(
          (res.data.scheduledDate ?? res.data.preferredDate).slice(0, 10),
        );
        setSlot(res.data.scheduledTimeSlot ?? res.data.preferredTimeSlot);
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

  async function saveSchedule() {
    if (!date || !slot) {
      toast.error("Select a pickup date and time slot");
      return;
    }
    if (date < todayLocal()) {
      toast.error("Pickup date cannot be in the past");
      return;
    }
    setSavingSchedule(true);
    try {
      await apiFetch(`/api/operator/requests/${id}/schedule`, {
        method: "PATCH",
        body: JSON.stringify({ date, timeSlot: slot }),
      });
      toast.success("Pickup schedule confirmed");
      await reload();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save schedule",
      );
    } finally {
      setSavingSchedule(false);
    }
  }

  function askCollect() {
    if (!request) return;
    for (const item of request.items) {
      const weight = Number(weights[item._id]);
      if (!weight || weight < 0.01) {
        toast.error(`Enter a valid actual weight for ${item.categoryName}`);
        return;
      }
    }
    setConfirmCollect(true);
  }

  async function submitCollection() {
    if (!request) return;
    setCollecting(true);
    try {
      await apiFetch(`/api/operator/requests/${id}/collect`, {
        method: "PATCH",
        body: JSON.stringify({
          items: request.items.map((item) => ({
            itemId: item._id,
            actualWeight: Number(weights[item._id]),
          })),
          collectionProof: proof || undefined,
          collectionNotes: notes.trim() || undefined,
        }),
      });
      toast.success("Collection recorded and final fee calculated");
      setConfirmCollect(false);
      await reload();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not record collection",
      );
    } finally {
      setCollecting(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-10 w-72" />
        <div className="skeleton h-64 w-full" />
      </div>
    );
  }

  if (failed || !request) {
    return (
      <div className="rounded-box bg-base-100 p-8 text-center">
        <p className="mb-4">Request not found or not assigned to you.</p>
        <Link href="/operator/requests" className="btn btn-primary">
          Back to my requests
        </Link>
      </div>
    );
  }

  const canSchedule = ["APPROVED", "SCHEDULED"].includes(request.status);
  const canCollect = request.status === "SCHEDULED";

  return (
    <div className="space-y-4">
      <Link href="/operator/requests" className="btn btn-ghost btn-sm">
        <ArrowLeft size={16} /> Back
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{request.requestNumber}</h1>
          <p className="text-sm opacity-70">
            Submitted on {formatDate(request.createdAt)}
          </p>
        </div>
        <div className="flex gap-2">
          <StatusBadge status={request.status} />
          <PaymentBadge status={request.paymentStatus} />
        </div>
      </div>

      {request.finalFee != null && (
        <div role="alert" className="alert alert-success">
          <span>Final collection fee: {formatMoney(request.finalFee)}</span>
        </div>
      )}

      {canSchedule && (
        <div className="rounded-box bg-base-100 p-4 shadow-sm sm:p-5">
          <h2 className="mb-3 font-semibold">Confirm pickup schedule</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="date"
              min={todayLocal()}
              className="input w-full"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <select
              className="select w-full"
              value={slot}
              onChange={(e) => setSlot(e.target.value)}
            >
              <option value="">Select a time slot</option>
              {TIME_SLOTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              className="btn btn-primary"
              onClick={saveSchedule}
              disabled={savingSchedule}
            >
              {savingSchedule ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                "Save schedule"
              )}
            </button>
          </div>
        </div>
      )}

      {canCollect && (
        <div className="rounded-box bg-base-100 p-4 shadow-sm sm:p-5">
          <h2 className="mb-1 font-semibold">Record waste collection</h2>
          <p className="mb-3 text-sm opacity-70">
            Enter the actual weight of each category. The final fee is
            calculated automatically.
          </p>

          <div className="space-y-3">
            {request.items.map((item) => (
              <div
                key={item._id}
                className="grid items-center gap-2 sm:grid-cols-3"
              >
                <div>
                  <div className="font-medium">{item.categoryName}</div>
                  <div className="text-xs opacity-70">
                    Estimated: {item.estimatedWeight} kg
                  </div>
                </div>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Actual weight (kg)"
                  className="input w-full sm:col-span-2"
                  value={weights[item._id] ?? ""}
                  onChange={(e) =>
                    setWeights((prev) => ({
                      ...prev,
                      [item._id]: e.target.value,
                    }))
                  }
                />
              </div>
            ))}
          </div>

          <div className="mt-4">
            <label className="mb-1 block text-sm font-medium">
              Collection proof (optional)
            </label>
            <ImageUpload folder="proofs" value={proof} onChange={setProof} />
          </div>
          <div className="mt-4">
            <label className="mb-1 block text-sm font-medium">
              Collection notes (optional)
            </label>
            <textarea
              className="textarea w-full"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <button className="btn btn-primary mt-4" onClick={askCollect}>
            Submit collection
          </button>
        </div>
      )}

      <RequestDetailsView request={request} showCustomer />

      {confirmCollect && (
        <ConfirmDialog
          title="Submit collection"
          message="The final fee will be calculated from these weights and sent to the customer for payment. You cannot change the weights after this."
          confirmLabel="Submit"
          loading={collecting}
          onConfirm={submitCollection}
          onCancel={() => setConfirmCollect(false)}
        />
      )}
    </div>
  );
}
