"use client";

import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import OperatorDetailsModal from "@/components/admin/OperatorDetailsModal";
import OperatorFormModal from "@/components/admin/OperatorFormModal";
import ConfirmDialog from "@/components/ConfirmDialog";
import { apiFetch } from "@/lib/api";
import type { Operator, Pagination } from "@/lib/types";

interface ListResponse {
  data: Operator[];
  pagination: Pagination;
}

export default function AdminOperatorsPage() {
  const [operators, setOperators] = useState<Operator[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [modal, setModal] = useState<{
    open: boolean;
    operator: Operator | null;
  }>({
    open: false,
    operator: null,
  });
  const [viewId, setViewId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Operator | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchOperators = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(page),
      limit: "8",
      sort,
    });
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    return apiFetch<ListResponse>(`/api/admin/operators?${params}`);
  }, [page, search, status, sort]);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchOperators();
      setOperators(res.data);
      setPagination(res.pagination);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load operators",
      );
    } finally {
      setLoading(false);
    }
  }, [fetchOperators]);

  useEffect(() => {
    let active = true;
    fetchOperators()
      .then((res) => {
        if (!active) return;
        setOperators(res.data);
        setPagination(res.pagination);
      })
      .catch((error) => {
        if (!active) return;
        toast.error(
          error instanceof Error ? error.message : "Failed to load operators",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchOperators]);

  async function handleDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const res = await apiFetch<{ message: string }>(
        `/api/admin/operators/${toDelete._id}`,
        { method: "DELETE" },
      );
      toast.success(res.message);
      setToDelete(null);
      if (operators.length === 1 && page > 1) setPage(page - 1);
      else await reload();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Operators</h1>
        <button
          className="btn btn-primary"
          onClick={() => setModal({ open: true, operator: null })}
        >
          <Plus size={18} /> Add operator
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="input w-full sm:col-span-2">
          <Search size={16} className="opacity-60" />
          <input
            type="search"
            placeholder="Search by name, email or phone"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </label>
        <select
          className="select w-full"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <select
          className="select w-full"
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name">Name (A-Z)</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100">
        <table className="table">
          <thead>
            <tr>
              <th>Operator</th>
              <th>Phone</th>
              <th>Requests</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td colSpan={5}>
                    <div className="skeleton h-12 w-full" />
                  </td>
                </tr>
              ))
            ) : operators.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center opacity-70">
                  No operators found.
                </td>
              </tr>
            ) : (
              operators.map((operator) => (
                <tr key={operator._id}>
                  <td>
                    <div className="font-semibold">{operator.name}</div>
                    <div className="text-xs opacity-70">{operator.email}</div>
                  </td>
                  <td>{operator.phone || "-"}</td>
                  <td>
                    {operator.stats?.total ?? 0} total
                    <span className="block text-xs opacity-70">
                      {operator.stats?.active ?? 0} in progress
                    </span>
                  </td>
                  <td>
                    <span
                      className={`badge ${operator.isActive === false ? "badge-outline" : "badge-success"}`}
                    >
                      {operator.isActive === false ? "Inactive" : "Active"}
                    </span>
                  </td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button
                        className="btn btn-ghost btn-sm btn-square"
                        aria-label="View details"
                        onClick={() => setViewId(operator._id)}
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        className="btn btn-ghost btn-sm btn-square"
                        aria-label="Edit"
                        onClick={() => setModal({ open: true, operator })}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        className="btn btn-ghost btn-sm btn-square text-error"
                        aria-label="Delete"
                        onClick={() => setToDelete(operator)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && pagination.total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <span className="opacity-70">{pagination.total} operators</span>
          <div className="join">
            <button
              className="btn join-item btn-sm"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Prev
            </button>
            <button className="btn join-item btn-sm no-animation">
              Page {pagination.page} of {pagination.totalPages}
            </button>
            <button
              className="btn join-item btn-sm"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {modal.open && (
        <OperatorFormModal
          key={modal.operator?._id ?? "new"}
          operator={modal.operator}
          onClose={() => setModal({ open: false, operator: null })}
          onSaved={() => {
            setModal({ open: false, operator: null });
            void reload();
          }}
        />
      )}

      {viewId && (
        <OperatorDetailsModal
          operatorId={viewId}
          onClose={() => setViewId(null)}
        />
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete operator"
          message={`Delete ${toDelete.name}? If this operator has collection records, the account will be deactivated instead.`}
          loading={deleting}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
