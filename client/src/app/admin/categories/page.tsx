"use client";

import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import CategoryFormModal from "@/components/admin/CategoryFormModal";
import ConfirmDialog from "@/components/ConfirmDialog";
import { apiFetch } from "@/lib/api";
import type { Category, Pagination } from "@/lib/types";

interface ListResponse {
  data: Category[];
  pagination: Pagination;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [modal, setModal] = useState<{
    open: boolean;
    category: Category | null;
  }>({
    open: false,
    category: null,
  });
  const [toDelete, setToDelete] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchCategories = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(page),
      limit: "8",
      sort,
    });
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    return apiFetch<ListResponse>(`/api/admin/categories?${params}`);
  }, [page, search, status, sort]);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchCategories();
      setCategories(res.data);
      setPagination(res.pagination);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load categories",
      );
    } finally {
      setLoading(false);
    }
  }, [fetchCategories]);

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((res) => {
        if (!active) return;
        setCategories(res.data);
        setPagination(res.pagination);
      })
      .catch((error) => {
        if (!active) return;
        toast.error(
          error instanceof Error ? error.message : "Failed to load categories",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchCategories]);

  async function handleDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const res = await apiFetch<{ message: string }>(
        `/api/admin/categories/${toDelete._id}`,
        { method: "DELETE" },
      );
      toast.success(res.message);
      setToDelete(null);
      if (categories.length === 1 && page > 1) setPage(page - 1);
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
        <h1 className="text-2xl font-bold">Waste categories</h1>
        <button
          className="btn btn-primary"
          onClick={() => setModal({ open: true, category: null })}
        >
          <Plus size={18} /> Add category
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="input w-full sm:col-span-2">
          <Search size={16} className="opacity-60" />
          <input
            type="search"
            placeholder="Search by name"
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
          <option value="price-low">Price: low to high</option>
          <option value="price-high">Price: high to low</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100">
        <table className="table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Price / kg</th>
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
            ) : categories.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-10 text-center opacity-70">
                  No categories found.
                </td>
              </tr>
            ) : (
              categories.map((category) => (
                <tr key={category._id}>
                  <td>
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={category.image}
                        alt={category.name}
                        className="h-12 w-12 shrink-0 rounded-lg object-cover"
                      />
                      <div>
                        <div className="font-semibold">{category.name}</div>
                        <div className="max-w-xs truncate text-xs opacity-70">
                          {category.description}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>৳{category.pricePerKg}</td>
                  <td>
                    <span
                      className={`badge ${category.isActive ? "badge-success" : "badge-outline"}`}
                    >
                      {category.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button
                        className="btn btn-ghost btn-sm btn-square"
                        aria-label="Edit"
                        onClick={() => setModal({ open: true, category })}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        className="btn btn-ghost btn-sm btn-square text-error"
                        aria-label="Delete"
                        onClick={() => setToDelete(category)}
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
          <span className="opacity-70">{pagination.total} categories</span>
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
        <CategoryFormModal
          key={modal.category?._id ?? "new"}
          category={modal.category}
          onClose={() => setModal({ open: false, category: null })}
          onSaved={() => {
            setModal({ open: false, category: null });
            void reload();
          }}
        />
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete category"
          message={`Delete "${toDelete.name}"? If it is already used in collection requests, it will be deactivated instead.`}
          loading={deleting}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
