"use client";

import { useState } from "react";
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
    <div className="modal modal-open">
      <div className="modal-box">
        <h3 className="text-lg font-bold">Reject request</h3>
        <p className="mt-1 text-sm opacity-70">
          The customer will see this reason.
        </p>
        <textarea
          className="textarea mt-4 w-full"
          rows={4}
          placeholder="Reason for rejection"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        {error && <p className="mt-1 text-sm text-error">{error}</p>}

        <div className="modal-action">
          <button className="btn" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button className="btn btn-error" onClick={submit} disabled={saving}>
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
