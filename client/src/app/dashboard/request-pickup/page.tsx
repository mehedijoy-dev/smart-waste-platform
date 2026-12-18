"use client";

import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import ImageUpload from "@/components/ImageUpload";
import { apiFetch } from "@/lib/api";
import { TIME_SLOTS } from "@/lib/constants";
import type { Area, Category } from "@/lib/types";
import { todayLocal } from "@/lib/utils";

interface ItemState {
  weight: string;
  description: string;
  image: string;
}

const STEPS = ["Categories", "Quantity", "Pickup", "Review"];
const EMPTY_PICKUP = {
  address: "",
  areaId: "",
  preferredDate: "",
  preferredTimeSlot: "",
  instructions: "",
};

export default function RequestPickupPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);

  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<Record<string, ItemState>>({});
  const [pickup, setPickup] = useState(EMPTY_PICKUP);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<{
    _id: string;
    requestNumber: string;
  } | null>(null);

  useEffect(() => {
    Promise.all([
      apiFetch<{ data: Category[] }>("/api/categories"),
      apiFetch<{ data: Area[] }>("/api/areas"),
    ])
      .then(([cats, ars]) => {
        setCategories(cats.data);
        setAreas(ars.data);
      })
      .catch((e) =>
        toast.error(e instanceof Error ? e.message : "Failed to load data"),
      )
      .finally(() => setLoading(false));
  }, []);

  const selectedCategories = categories.filter((c) => selected[c._id]);

  const estimatedTotal = useMemo(
    () =>
      selectedCategories.reduce(
        (sum, c) => sum + (Number(selected[c._id].weight) || 0) * c.pricePerKg,
        0,
      ),
    [selectedCategories, selected],
  );

  function toggleCategory(id: string) {
    setError("");
    setSelected((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = { weight: "", description: "", image: "" };
      return next;
    });
  }

  function updateItem(id: string, patch: Partial<ItemState>) {
    setSelected((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));
  }

  function updatePickup(patch: Partial<typeof EMPTY_PICKUP>) {
    setPickup((prev) => ({ ...prev, ...patch }));
  }

  function validateStep(index: number) {
    if (index === 0 && selectedCategories.length === 0) {
      return "Select at least one waste category";
    }
    if (index === 1) {
      for (const c of selectedCategories) {
        const weight = Number(selected[c._id].weight);
        if (!weight || weight < 0.1) {
          return `Enter a valid estimated weight (minimum 0.1 kg) for ${c.name}`;
        }
      }
    }
    if (index === 2) {
      if (pickup.address.trim().length < 5)
        return "Enter a complete pickup address";
      if (!pickup.areaId) return "Select a service area";
      if (!pickup.preferredDate) return "Select a preferred pickup date";
      if (pickup.preferredDate < todayLocal())
        return "Pickup date cannot be in the past";
      if (!pickup.preferredTimeSlot) return "Select a preferred time slot";
    }
    return "";
  }

  function next() {
    const message = validateStep(step);
    setError(message);
    if (!message) setStep(step + 1);
  }

  async function submit() {
    setSubmitting(true);
    try {
      const payload = {
        items: selectedCategories.map((c) => ({
          categoryId: c._id,
          estimatedWeight: Number(selected[c._id].weight),
          description: selected[c._id].description.trim() || undefined,
          image: selected[c._id].image || undefined,
        })),
        address: pickup.address.trim(),
        areaId: pickup.areaId,
        preferredDate: pickup.preferredDate,
        preferredTimeSlot: pickup.preferredTimeSlot,
        instructions: pickup.instructions.trim() || undefined,
      };
      const res = await apiFetch<{
        data: { _id: string; requestNumber: string };
      }>("/api/requests", { method: "POST", body: JSON.stringify(payload) });
      setCreated(res.data);
      toast.success("Pickup request submitted");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not submit request");
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setSelected({});
    setPickup(EMPTY_PICKUP);
    setStep(0);
    setError("");
    setCreated(null);
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-10 w-64" />
        <div className="skeleton h-12 w-full" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-48" />
          ))}
        </div>
      </div>
    );
  }

  if (created) {
    return (
      <div className="mx-auto max-w-lg rounded-box bg-base-100 p-8 text-center shadow-sm">
        <CheckCircle2 className="mx-auto text-success" size={56} />
        <h1 className="mt-4 text-2xl font-bold">Request submitted</h1>
        <p className="mt-2 opacity-80">
          Your request number is{" "}
          <span className="font-semibold">{created.requestNumber}</span>. Our
          team will review it and assign an operator soon.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard/requests" className="btn btn-primary">
            View my requests
          </Link>
          <button className="btn" onClick={reset}>
            Request another pickup
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Request waste pickup</h1>
        <p className="text-sm opacity-70">
          The weight you enter is only an estimate. The operator records the
          actual weight after collection and the final fee is based on that.
        </p>
      </div>

      <ul className="steps w-full">
        {STEPS.map((label, i) => (
          <li key={label} className={`step ${i <= step ? "step-primary" : ""}`}>
            {label}
          </li>
        ))}
      </ul>

      <div className="rounded-box bg-base-100 p-4 shadow-sm sm:p-6">
        {/* Step 1: categories */}
        {step === 0 &&
          (categories.length === 0 ? (
            <p className="py-6 text-center opacity-70">
              No waste categories are available right now.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => {
                const active = Boolean(selected[category._id]);
                return (
                  <button
                    type="button"
                    key={category._id}
                    onClick={() => toggleCategory(category._id)}
                    className={`overflow-hidden rounded-box border-2 text-left transition ${
                      active ? "border-primary bg-primary/5" : "border-base-300"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={category.image}
                      alt={category.name}
                      className="h-32 w-full object-cover"
                    />
                    <div className="p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{category.name}</span>
                        <input
                          type="checkbox"
                          className="checkbox checkbox-primary checkbox-sm"
                          checked={active}
                          readOnly
                        />
                      </div>
                      <p className="text-sm text-primary">
                        ৳{category.pricePerKg} / kg
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs opacity-70">
                        {category.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ))}

        {/* Step 2: quantities */}
        {step === 1 && (
          <div className="space-y-5">
            {selectedCategories.map((c) => (
              <div
                key={c._id}
                className="rounded-box border border-base-300 p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-semibold">{c.name}</span>
                  <span className="text-sm opacity-70">
                    ৳{c.pricePerKg} / kg
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Estimated weight (kg)
                    </label>
                    <input
                      type="number"
                      min="0.1"
                      step="0.1"
                      className="input w-full"
                      value={selected[c._id].weight}
                      onChange={(e) =>
                        updateItem(c._id, { weight: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Description (optional)
                    </label>
                    <input
                      className="input w-full"
                      value={selected[c._id].description}
                      onChange={(e) =>
                        updateItem(c._id, { description: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="mt-3">
                  <label className="mb-1 block text-sm font-medium">
                    Waste photo (optional)
                  </label>
                  <ImageUpload
                    folder="waste"
                    value={selected[c._id].image}
                    onChange={(url) => updateItem(c._id, { image: url })}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Step 3: pickup info */}
        {step === 2 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium">
                Pickup address
              </label>
              <textarea
                className="textarea w-full"
                rows={2}
                value={pickup.address}
                onChange={(e) => updatePickup({ address: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium">
                City / area
              </label>
              <select
                className="select w-full"
                value={pickup.areaId}
                onChange={(e) => updatePickup({ areaId: e.target.value })}
              >
                <option value="">Select a service area</option>
                {areas.map((area) => (
                  <option key={area._id} value={area._id}>
                    {area.name}, {area.city}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">
                Preferred date
              </label>
              <input
                type="date"
                min={todayLocal()}
                className="input w-full"
                value={pickup.preferredDate}
                onChange={(e) =>
                  updatePickup({ preferredDate: e.target.value })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">
                Preferred time slot
              </label>
              <select
                className="select w-full"
                value={pickup.preferredTimeSlot}
                onChange={(e) =>
                  updatePickup({ preferredTimeSlot: e.target.value })
                }
              >
                <option value="">Select a time slot</option>
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium">
                Additional instructions (optional)
              </label>
              <textarea
                className="textarea w-full"
                rows={2}
                value={pickup.instructions}
                onChange={(e) => updatePickup({ instructions: e.target.value })}
              />
            </div>
          </div>
        )}

        {/* Step 4: review */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Est. weight</th>
                    <th>Unit price</th>
                    <th className="text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedCategories.map((c) => {
                    const weight = Number(selected[c._id].weight);
                    return (
                      <tr key={c._id}>
                        <td>
                          <div className="flex items-center gap-3">
                            {selected[c._id].image && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={selected[c._id].image}
                                alt={c.name}
                                className="h-10 w-10 shrink-0 rounded-lg object-cover"
                              />
                            )}
                            <div>
                              <div>{c.name}</div>
                              {selected[c._id].description && (
                                <div className="text-xs opacity-70">
                                  {selected[c._id].description}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>{weight} kg</td>
                        <td>৳{c.pricePerKg}/kg</td>
                        <td className="text-right">
                          ৳{(weight * c.pricePerKg).toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <th colSpan={3} className="text-right">
                      Estimated collection fee
                    </th>
                    <th className="text-right">৳{estimatedTotal.toFixed(2)}</th>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="grid gap-2 rounded-box bg-base-200 p-4 text-sm sm:grid-cols-2">
              <div>
                <span className="opacity-70">Address:</span> {pickup.address}
              </div>
              <div>
                <span className="opacity-70">Area:</span>{" "}
                {areas.find((a) => a._id === pickup.areaId)?.name},{" "}
                {areas.find((a) => a._id === pickup.areaId)?.city}
              </div>
              <div>
                <span className="opacity-70">Date:</span> {pickup.preferredDate}
              </div>
              <div>
                <span className="opacity-70">Time:</span>{" "}
                {pickup.preferredTimeSlot}
              </div>
              {pickup.instructions && (
                <div className="sm:col-span-2">
                  <span className="opacity-70">Instructions:</span>{" "}
                  {pickup.instructions}
                </div>
              )}
            </div>
            <p className="text-xs opacity-70">
              This fee is only an estimate. The final fee is calculated from the
              actual weight recorded by the operator.
            </p>
          </div>
        )}

        {error && (
          <div role="alert" className="alert alert-error mt-4">
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 flex justify-between">
          <button
            className="btn"
            disabled={step === 0 || submitting}
            onClick={() => {
              setError("");
              setStep(step - 1);
            }}
          >
            Back
          </button>
          {step < STEPS.length - 1 ? (
            <button className="btn btn-primary" onClick={next}>
              Next
            </button>
          ) : (
            <button
              className="btn btn-primary"
              onClick={submit}
              disabled={submitting}
            >
              {submitting ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                "Submit request"
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
