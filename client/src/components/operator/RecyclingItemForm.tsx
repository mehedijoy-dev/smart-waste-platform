"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import type { RecyclingCenterOption, RecyclingItem } from "@/lib/types";

interface Props {
  requestId: string;
  item: RecyclingItem;
  centers: RecyclingCenterOption[];
  disabled: boolean;
  onSaved: () => void;
}

export default function RecyclingItemForm({
  requestId,
  item,
  centers,
  disabled,
  onSaved,
}: Props) {
  const actual = item.actualWeight ?? 0;
  const [recyclable, setRecyclable] = useState(
    item.recyclableWeight?.toString() ?? "",
  );
  const [nonRecyclable, setNonRecyclable] = useState(
    item.nonRecyclableWeight?.toString() ?? "",
  );
  const [center, setCenter] = useState(item.recyclingCenter ?? "");
  const [notes, setNotes] = useState(item.processingNotes ?? "");
  const [saving, setSaving] = useState(false);
  const processed = item.processingStatus === "PROCESSED";

  // non-recyclable is filled automatically, it can still be edited
  function changeRecyclable(value: string) {
    setRecyclable(value);
    const number = Number(value);
    if (value !== "" && !Number.isNaN(number)) {
      setNonRecyclable(
        String(Math.max(0, Math.round((actual - number) * 100) / 100)),
      );
    }
  }

  async function save() {
    const r = Number(recyclable);
    const n = Number(nonRecyclable);
    if (recyclable === "" || nonRecyclable === "" || r < 0 || n < 0) {
      toast.error("Enter both the recyclable and non-recyclable weight");
      return;
    }
    if (Math.abs(r + n - actual) > 0.01) {
      toast.error(`Recyclable + non-recyclable must equal ${actual} kg`);
      return;
    }

    setSaving(true);
    try {
      await apiFetch(`/api/operator/recycling/${requestId}/items/${item._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          recyclableWeight: r,
          nonRecyclableWeight: n,
          recyclingCenter: center || undefined,
          processingNotes: notes.trim() || undefined,
        }),
      });
      toast.success(`${item.categoryName} saved`);
      onSaved();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-box border border-base-300 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="font-semibold">
          {item.categoryName}
          <span className="ml-2 text-sm font-normal opacity-70">
            Collected: {actual} kg
          </span>
        </div>
        <span
          className={`badge ${processed ? "badge-success" : "badge-outline"}`}
        >
          {processed ? "PROCESSED" : "PENDING"}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-medium">
            Recyclable (kg)
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            className="input w-full"
            value={recyclable}
            disabled={disabled}
            onChange={(e) => changeRecyclable(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">
            Non-recyclable (kg)
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            className="input w-full"
            value={nonRecyclable}
            disabled={disabled}
            onChange={(e) => setNonRecyclable(e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium">
            Recycling center (optional)
          </label>
          <select
            className="select w-full"
            value={center}
            disabled={disabled}
            onChange={(e) => setCenter(e.target.value)}
          >
            <option value="">No center selected</option>
            {centers.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name} ({c.address})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto]">
        <input
          className="input w-full"
          placeholder="Processing notes (optional)"
          value={notes}
          disabled={disabled}
          onChange={(e) => setNotes(e.target.value)}
        />
        {!disabled && (
          <button className="btn btn-primary" onClick={save} disabled={saving}>
            {saving ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              "Save"
            )}
          </button>
        )}
      </div>
    </div>
  );
}
