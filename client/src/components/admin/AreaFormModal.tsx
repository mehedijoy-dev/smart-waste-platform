"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MapPin, X } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import type { Area } from "@/lib/types";
import { areaFormSchema, type AreaFormValues } from "@/lib/validations";

interface Props {
  area: Area | null;
  onClose: () => void;
  onSaved: () => void;
}

export default function AreaFormModal({ area, onClose, onSaved }: Props) {
  const isEdit = Boolean(area);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AreaFormValues>({
    resolver: zodResolver(areaFormSchema),
    defaultValues: {
      name: area?.name ?? "",
      city: area?.city ?? "",
      description: area?.description ?? "",
      isActive: area?.isActive ?? true,
    },
  });

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !isSubmitting) {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, isSubmitting]);

  async function onSubmit(values: AreaFormValues) {
    try {
      await apiFetch(
        isEdit ? `/api/admin/areas/${area!._id}` : "/api/admin/areas",
        {
          method: isEdit ? "PATCH" : "POST",
          body: JSON.stringify(values),
        },
      );
      toast.success(isEdit ? "Area updated" : "Area created");
      onSaved();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    }
  }

  return (
    <div
      className="modal modal-open bg-[#090F0B]/75 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div className="modal-box relative max-w-lg overflow-hidden rounded-3xl border border-[#1F3124] bg-[#111C14] p-6 text-white shadow-[0_28px_70px_-20px_rgba(0,0,0,0.85)] sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#A3E635]/15 blur-3xl" />

        <div className="relative flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/35 bg-[#A3E635]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A3E635]">
              <MapPin className="h-3 w-3" />
              Service area
            </div>
            <h3 className="mt-2.5 text-xl font-bold tracking-tight text-white">
              {isEdit ? "Edit service area" : "Add service area"}
            </h3>
            <p className="mt-1 text-xs text-white/65">
              {isEdit
                ? "Update zone details or pickup availability."
                : "Create a new coverage zone for customer pickups."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white/75 transition hover:border-[#A3E635]/60 hover:bg-[#A3E635]/15 hover:text-[#A3E635] disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="relative mt-5 space-y-4"
        >
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/75">
              Area name
            </label>
            <input
              {...register("name")}
              placeholder="e.g. Tejgaon Industrial Area"
              className="input w-full rounded-2xl border border-white/15 bg-[#16241A] text-sm text-white placeholder:text-white/35 focus:border-[#A3E635] focus:outline-none"
            />
            {errors.name && (
              <p className="mt-1.5 text-xs font-medium text-[#FCA5A5]">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/75">
              City or district
            </label>
            <input
              {...register("city")}
              placeholder="e.g. Dhaka"
              className="input w-full rounded-2xl border border-white/15 bg-[#16241A] text-sm text-white placeholder:text-white/35 focus:border-[#A3E635] focus:outline-none"
            />
            {errors.city && (
              <p className="mt-1.5 text-xs font-medium text-[#FCA5A5]">
                {errors.city.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/75">
              Description
            </label>
            <textarea
              {...register("description")}
              placeholder="Short notes on coverage, landmarks, or schedule..."
              className="textarea w-full rounded-2xl border border-white/15 bg-[#16241A] text-sm text-white placeholder:text-white/35 focus:border-[#A3E635] focus:outline-none"
              rows={3}
            />
            {errors.description && (
              <p className="mt-1.5 text-xs font-medium text-[#FCA5A5]">
                {errors.description.message}
              </p>
            )}
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#16241A]/80 px-4 py-3 transition hover:border-[#A3E635]/40">
            <div>
              <span className="block text-sm font-semibold text-white">
                Active service zone
              </span>
              <span className="block text-xs text-white/60">
                Customers can request pickups in this area
              </span>
            </div>
            <input
              type="checkbox"
              {...register("isActive")}
              className="toggle border-white/25 bg-white/15 checked:border-[#A3E635] checked:bg-[#A3E635] checked:text-[#111C14]"
            />
          </label>

          <div className="modal-action mt-6 flex items-center justify-end gap-2.5 border-t border-white/10 pt-4">
            <button
              type="button"
              className="btn rounded-full border border-white/15 bg-white/5 px-5 text-white hover:border-white/30 hover:bg-white/10"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn rounded-full border-0 bg-[#A3E635] px-6 font-bold text-[#111C14] hover:bg-[#BEF264]"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="loading loading-spinner loading-sm" />
              ) : isEdit ? (
                "Save changes"
              ) : (
                "Create area"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
