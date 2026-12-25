"use client";

import { AlertTriangle, Truck, UserCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import type { OperatorOption } from "@/lib/types";

interface Props {
  requestId: string;
  isReassign: boolean;
  onClose: () => void;
  onDone: () => void;
}

export default function AssignOperatorModal({
  requestId,
  isReassign,
  onClose,
  onDone,
}: Props) {
  const [operators, setOperators] = useState<OperatorOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [operatorId, setOperatorId] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<{ data: OperatorOption[] }>("/api/admin/requests/operators")
      .then((res) => setOperators(res.data))
      .catch((e) =>
        toast.error(
          e instanceof Error ? e.message : "Failed to load operators",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !saving) {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, saving]);

  async function submit() {
    if (!operatorId) {
      toast.error("Select an operator");
      return;
    }
    setSaving(true);
    try {
      await apiFetch(`/api/admin/requests/${requestId}/assign`, {
        method: "PATCH",
        body: JSON.stringify({ operatorId }),
      });
      toast.success(
        isReassign ? "Operator reassigned" : "Request approved and assigned",
      );
      onDone();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not assign operator",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="modal modal-open bg-[#090F0B]/75 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <div className="modal-box relative max-w-lg overflow-hidden rounded-3xl border border-[#1F3124] bg-[#111C14] p-6 text-white shadow-[0_28px_70px_-20px_rgba(0,0,0,0.85)] sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#A3E635]/15 blur-3xl" />

        <div className="relative flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/35 bg-[#A3E635]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A3E635]">
              {isReassign ? (
                <Truck className="h-3 w-3" />
              ) : (
                <UserCheck className="h-3 w-3" />
              )}
              Dispatch assignment
            </div>
            <h3 className="mt-2.5 text-xl font-bold tracking-tight text-white">
              {isReassign ? "Reassign operator" : "Approve and assign operator"}
            </h3>
            <p className="mt-1 text-xs text-white/65">
              Request{" "}
              <span className="font-mono text-[#A3E635]">
                #{requestId.slice(-6)}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white/75 transition hover:border-[#A3E635]/60 hover:bg-[#A3E635]/15 hover:text-[#A3E635] disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative mt-5 space-y-3">
          {loading ? (
            <div className="h-12 w-full animate-pulse rounded-2xl border border-white/10 bg-[#16241A]" />
          ) : operators.length === 0 ? (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#A3E635]" />
              <p className="leading-relaxed">
                No active operators found. Create or activate one from the
                Operators page first.
              </p>
            </div>
          ) : (
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label
                  htmlFor="operator-select"
                  className="font-semibold uppercase tracking-wider text-white/75"
                >
                  Active operator
                </label>
                <span className="rounded-full border border-[#A3E635]/30 bg-[#A3E635]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#A3E635]">
                  {operators.length} available
                </span>
              </div>
              <select
                id="operator-select"
                className="select w-full rounded-2xl border border-white/15 bg-[#16241A] text-sm text-white focus:border-[#A3E635] focus:outline-none"
                value={operatorId}
                onChange={(e) => setOperatorId(e.target.value)}
              >
                <option value="" className="bg-[#111C14] text-white/60">
                  Select an operator
                </option>
                {operators.map((operator) => (
                  <option
                    key={operator._id}
                    value={operator._id}
                    className="bg-[#111C14] text-white"
                  >
                    {operator.name}
                    {operator.phone ? ` (${operator.phone})` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}

          {isReassign && (
            <div className="rounded-2xl border border-white/10 bg-[#16241A]/70 px-4 py-3 text-xs leading-relaxed text-white/70">
              The new operator will need to confirm the pickup schedule again.
            </div>
          )}
        </div>

        <div className="modal-action relative mt-6 flex items-center justify-end gap-2.5 border-t border-white/10 pt-4">
          <button
            type="button"
            className="btn rounded-full border border-white/15 bg-white/5 px-5 text-white hover:border-white/30 hover:bg-white/10"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn rounded-full border-0 bg-[#A3E635] px-6 font-bold text-[#111C14] hover:bg-[#BEF264]"
            onClick={submit}
            disabled={saving || loading || operators.length === 0}
          >
            {saving ? (
              <span className="loading loading-spinner loading-sm" />
            ) : isReassign ? (
              "Reassign"
            ) : (
              "Approve and assign"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
