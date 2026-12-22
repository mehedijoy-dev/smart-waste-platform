"use client";

import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import AreaFormModal from "@/components/admin/AreaFormModal";
import ConfirmDialog from "@/components/ConfirmDialog";
import { apiFetch } from "@/lib/api";
import type { Area, Pagination } from "@/lib/types";

interface ListResponse {
  data: Area[];
  pagination: Pagination;
}

export default function AdminAreasPage() {
  const [areas, setAreas] = useState<Area[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [modal, setModal] = useState<{ open: boolean; area: Area | null }>({
    open: false,
    area: null,
  });
  const [toDelete, setToDelete] = useState<Area | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchAreas = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(page),
      limit: "8",
      sort,
    });
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    return apiFetch<ListResponse>(`/api/admin/areas?${params}`);
  }, [page, search, status, sort]);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAreas();
      setAreas(res.data);
      setPagination(res.pagination);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load areas",
      );
    } finally {
      setLoading(false);
    }
  }, [fetchAreas]);

  useEffect(() => {
    let active = true;
    fetchAreas()
      .then((res) => {
        if (!active) return;
        setAreas(res.data);
        setPagination(res.pagination);
      })
      .catch((error) => {
        if (!active) return;
        toast.error(
          error instanceof Error ? error.message : "Failed to load areas",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchAreas]);

  async function handleDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const res = await apiFetch<{ message: string }>(
        `/api/admin/areas/${toDelete._id}`,
        { method: "DELETE" },
      );
      toast.success(res.message);
      setToDelete(null);
      if (areas.length === 1 && page > 1) setPage(page - 1);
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
        <h1 className="text-2xl font-bold">Service areas</h1>
        <button
          className="btn btn-primary"
          onClick={() => setModal({ open: true, area: null })}
        >
          <Plus size={18} /> Add area
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="input w-full sm:col-span-2">
          <Search size={16} className="opacity-60" />
          <input
            type="search"
            placeholder="Search by area or city"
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
          <option value="name">Area (A-Z)</option>
          <option value="city">City (A-Z)</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100">
        <table className="table">
          <thead>
            <tr>
              <th>Area</th>
              <th>City / District</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td colSpan={4}>
                    <div className="skeleton h-12 w-full" />
                  </td>
                </tr>
              ))
            ) : areas.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-10 text-center opacity-70">
                  No areas found.
                </td>
              </tr>
            ) : (
              areas.map((area) => (
                <tr key={area._id}>
                  <td>
                    <div className="font-semibold">{area.name}</div>
                    <div className="max-w-xs truncate text-xs opacity-70">
                      {area.description}
                    </div>
                  </td>
                  <td>{area.city}</td>
                  <td>
                    <span
                      className={`badge ${area.isActive ? "badge-success" : "badge-outline"}`}
                    >
                      {area.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button
                        className="btn btn-ghost btn-sm btn-square"
                        aria-label="Edit"
                        onClick={() => setModal({ open: true, area })}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        className="btn btn-ghost btn-sm btn-square text-error"
                        aria-label="Delete"
                        onClick={() => setToDelete(area)}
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
          <span className="opacity-70">{pagination.total} areas</span>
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
        <AreaFormModal
          key={modal.area?._id ?? "new"}
          area={modal.area}
          onClose={() => setModal({ open: false, area: null })}
          onSaved={() => {
            setModal({ open: false, area: null });
            void reload();
          }}
        />
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete area"
          message={`Delete "${toDelete.name}"? If it is already used in collection requests, it will be deactivated instead.`}
          loading={deleting}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
