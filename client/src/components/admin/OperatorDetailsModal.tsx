"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import type { Operator, RecentRequest } from "@/lib/types";

interface Props {
  operatorId: string;
  onClose: () => void;
}

interface DetailsResponse {
  data: Operator;
  recentRequests: RecentRequest[];
}

export default function OperatorDetailsModal({ operatorId, onClose }: Props) {
  const [details, setDetails] = useState<DetailsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    apiFetch<DetailsResponse>(`/api/admin/operators/${operatorId}`)
      .then((res) => {
        if (!cancelled) setDetails(res);
      })
      .catch((error) => {
        toast.error(
          error instanceof Error ? error.message : "Failed to load operator",
        );
        onClose();
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [operatorId, onClose]);

  const operator = details?.data;
  const stats = operator?.stats;

  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-2xl">
        {loading || !operator ? (
          <div className="space-y-3">
            <div className="skeleton h-8 w-1/2" />
            <div className="skeleton h-24 w-full" />
            <div className="skeleton h-32 w-full" />
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-xl font-bold">{operator.name}</h3>
                <p className="text-sm opacity-70">{operator.email}</p>
                <p className="text-sm opacity-70">
                  {operator.phone || "No phone number"}
                </p>
              </div>
              <span
                className={`badge ${operator.isActive === false ? "badge-outline" : "badge-success"}`}
              >
                {operator.isActive === false ? "Inactive" : "Active"}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Assigned", stats?.total ?? 0],
                ["In progress", stats?.active ?? 0],
                ["Completed", stats?.completed ?? 0],
                ["Collected (kg)", stats?.collectedWeight ?? 0],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-box bg-base-200 p-3 text-center"
                >
                  <div className="text-xl font-bold">{value}</div>
                  <div className="text-xs opacity-70">{label}</div>
                </div>
              ))}
            </div>

            <h4 className="mt-5 font-semibold">Recent requests</h4>
            {details!.recentRequests.length === 0 ? (
              <p className="mt-2 text-sm opacity-70">
                No requests assigned yet.
              </p>
            ) : (
              <div className="mt-2 overflow-x-auto">
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Request</th>
                      <th>Customer</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {details!.recentRequests.map((request) => (
                      <tr key={request._id}>
                        <td>{request.requestNumber}</td>
                        <td>{request.customerName}</td>
                        <td>
                          <span className="badge badge-outline badge-sm">
                            {request.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        <div className="modal-action">
          <button className="btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
