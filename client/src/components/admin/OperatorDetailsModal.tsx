"use client";

import { Mail, Phone, UserCheck, X } from "lucide-react";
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

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const operator = details?.data;
  const stats = operator?.stats;

  return (
    <div
      className="modal modal-open bg-[#090F0B]/75 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box relative max-h-[90vh] max-w-2xl overflow-y-auto rounded-3xl border border-[#1F3124] bg-[#111C14] p-6 text-white shadow-[0_28px_70px_-20px_rgba(0,0,0,0.85)] sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#A3E635]/15 blur-3xl" />

        {loading || !operator ? (
          <div className="space-y-3">
            <div className="h-8 w-1/2 animate-pulse rounded-xl bg-white/10" />
            <div className="h-24 w-full animate-pulse rounded-2xl bg-white/10" />
            <div className="h-32 w-full animate-pulse rounded-2xl bg-white/10" />
          </div>
        ) : (
          <>
            <div className="relative flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/35 bg-[#A3E635]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A3E635]">
                  <UserCheck className="h-3 w-3" />
                  Operator profile
                </div>
                <h3 className="mt-2.5 text-xl font-bold tracking-tight text-white">
                  {operator.name}
                </h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/70">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-[#A3E635]" />
                    {operator.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#A3E635]" />
                    {operator.phone || "No phone number"}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    operator.isActive === false
                      ? "border border-white/20 bg-white/5 text-white/65"
                      : "border border-[#A3E635]/40 bg-[#A3E635]/15 text-[#A3E635]"
                  }`}
                >
                  {operator.isActive === false ? "Inactive" : "Active"}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white/75 transition hover:border-[#A3E635]/60 hover:bg-[#A3E635]/15 hover:text-[#A3E635]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Assigned", stats?.total ?? 0],
                ["In progress", stats?.active ?? 0],
                ["Completed", stats?.completed ?? 0],
                ["Collected (kg)", stats?.collectedWeight ?? 0],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/10 bg-[#16241A] p-3.5 text-center"
                >
                  <div className="text-xl font-bold tabular-nums text-[#A3E635]">
                    {value}
                  </div>
                  <div className="mt-0.5 text-[11px] text-white/65">
                    {label}
                  </div>
                </div>
              ))}
            </div>

            <div className="relative mt-6">
              <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">
                Recent requests
              </h4>
              {details!.recentRequests.length === 0 ? (
                <p className="mt-2.5 rounded-2xl border border-white/10 bg-[#16241A]/60 px-4 py-3 text-sm text-white/65">
                  No requests assigned yet.
                </p>
              ) : (
                <div className="mt-2.5 overflow-x-auto rounded-2xl border border-white/10 bg-[#16241A]">
                  <table className="table table-sm text-white">
                    <thead>
                      <tr className="border-white/10 text-xs uppercase tracking-wider text-white/55">
                        <th>Request</th>
                        <th>Customer</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {details!.recentRequests.map((request) => (
                        <tr key={request._id} className="border-white/10">
                          <td className="font-mono text-xs text-[#A3E635]">
                            {request.requestNumber}
                          </td>
                          <td className="text-sm text-white/85">
                            {request.customerName}
                          </td>
                          <td>
                            <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-white/80">
                              {request.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        <div className="modal-action mt-6 border-t border-white/10 pt-4">
          <button
            type="button"
            className="btn rounded-full border border-white/15 bg-white/5 px-6 text-white hover:border-white/30 hover:bg-white/10"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
