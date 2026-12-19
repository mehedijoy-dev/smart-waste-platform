"use client";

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
    <div className="modal modal-open">
      <div className="modal-box">
        <h3 className="text-lg font-bold">
          {isReassign ? "Reassign operator" : "Approve and assign operator"}
        </h3>

        <div className="mt-4">
          {loading ? (
            <div className="skeleton h-12 w-full" />
          ) : operators.length === 0 ? (
            <p className="text-sm opacity-70">
              No active operators found. Create or activate one from the
              Operators page first.
            </p>
          ) : (
            <select
              className="select w-full"
              value={operatorId}
              onChange={(e) => setOperatorId(e.target.value)}
            >
              <option value="">Select an operator</option>
              {operators.map((operator) => (
                <option key={operator._id} value={operator._id}>
                  {operator.name}
                  {operator.phone ? ` (${operator.phone})` : ""}
                </option>
              ))}
            </select>
          )}
          {isReassign && (
            <p className="mt-2 text-xs opacity-70">
              The new operator will need to confirm the pickup schedule again.
            </p>
          )}
        </div>

        <div className="modal-action">
          <button className="btn" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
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
