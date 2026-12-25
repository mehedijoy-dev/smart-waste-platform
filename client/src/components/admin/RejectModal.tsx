"use client";

import { AlertCircle, X } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";

interface Props {
  requestId: string;
  onClose: () => void;
  onDone: () => void;
}

export default function RejectModal({ requestId, onClose, onDone }: Props) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !saving) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, saving]);

  async function submit() {
    if (reason.trim().length < 5) {
      setError("Enter a rejection reason (at least 5 characters)");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await apiFetch(`/api/admin/requests/${requestId}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ reason: reason.trim() }),
      });
      toast.success("Request rejected");
      onDone();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not reject request");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="modal modal-open bg-[#090F0B]/75 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="modal-box relative max-w-lg overflow-hidden rounded-3xl border border-[#1F3124] bg-[#111C14] p-6 text-white shadow-[0_28px_70px_-20px_rgba(0,0,0,0.85)] sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-rose-500/15 blur-3xl" />

        <div className="relative flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-400/35 bg-rose-500/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-rose-300">
              <AlertCircle className="h-3 w-3" />
              Action required
            </div>
            <h3 className="mt-2.5 text-xl font-bold tracking-tight text-white">
              Reject request
            </h3>
            <p className="mt-1 text-xs text-white/65">
              Request{" "}
              <span className="font-mono text-[#A3E635]">
                #{requestId.slice(-6)}
              </span>{" "}
              · The customer will see this reason.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white/75 transition hover:border-rose-400/60 hover:bg-rose-500/15 hover:text-rose-200 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative mt-5">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/75">
            Rejection reason
          </label>
          <textarea
            className="textarea w-full rounded-2xl border border-white/15 bg-[#16241A] text-sm text-white placeholder:text-white/35 focus:border-rose-400 focus:outline-none"
            rows={4}
            placeholder="Reason for rejection (e.g. outside active coverage or unsupported waste type)..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          {error && (
            <p className="mt-1.5 text-xs font-medium text-rose-300">{error}</p>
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
            className="btn rounded-full border-0 bg-rose-500 px-6 font-bold text-white hover:bg-rose-400"
            onClick={submit}
            disabled={saving}
          >
            {saving ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              "Reject request"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
