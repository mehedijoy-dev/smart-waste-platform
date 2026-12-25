"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Layers, X } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import ImageUpload from "@/components/ImageUpload";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/lib/types";
import { categoryFormSchema, type CategoryFormValues } from "@/lib/validations";

interface Props {
  category: Category | null;
  onClose: () => void;
  onSaved: () => void;
}

export default function CategoryFormModal({
  category,
  onClose,
  onSaved,
}: Props) {
  const isEdit = Boolean(category);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: category?.name ?? "",
      description: category?.description ?? "",
      image: category?.image ?? "",
      pricePerKg: category?.pricePerKg ?? 0,
      acceptedExamples: category?.acceptedExamples.join(", ") ?? "",
      isActive: category?.isActive ?? true,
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

  async function onSubmit(values: CategoryFormValues) {
    const payload = {
      name: values.name,
      description: values.description,
      image: values.image.trim(),
      pricePerKg: values.pricePerKg,
      isActive: values.isActive,
      acceptedExamples: values.acceptedExamples
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    try {
      await apiFetch(
        isEdit
          ? `/api/admin/categories/${category!._id}`
          : "/api/admin/categories",
        { method: isEdit ? "PATCH" : "POST", body: JSON.stringify(payload) },
      );
      toast.success(isEdit ? "Category updated" : "Category created");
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
      <div className="modal-box relative max-h-[90vh] max-w-xl overflow-y-auto rounded-3xl border border-[#1F3124] bg-[#111C14] p-6 text-white shadow-[0_28px_70px_-20px_rgba(0,0,0,0.85)] sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#A3E635]/15 blur-3xl" />

        <div className="relative flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/35 bg-[#A3E635]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A3E635]">
              <Layers className="h-3 w-3" />
              Waste category
            </div>
            <h3 className="mt-2.5 text-xl font-bold tracking-tight text-white">
              {isEdit ? "Edit category" : "Add category"}
            </h3>
            <p className="mt-1 text-xs text-white/65">
              {isEdit
                ? "Update pricing, examples, or visibility for this stream."
                : "Configure a new waste stream with per-kg pricing."}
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
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/75">
                Category name
              </label>
              <input
                {...register("name")}
                placeholder="e.g. Plastic & PET"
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
                Price per kg (৳)
              </label>
              <input
                type="number"
                step="0.01"
                {...register("pricePerKg", { valueAsNumber: true })}
                className="input w-full rounded-2xl border border-white/15 bg-[#16241A] text-sm text-white placeholder:text-white/35 focus:border-[#A3E635] focus:outline-none"
              />
              {errors.pricePerKg && (
                <p className="mt-1.5 text-xs font-medium text-[#FCA5A5]">
                  {errors.pricePerKg.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/75">
              Description
            </label>
            <textarea
              {...register("description")}
              placeholder="Short description of this waste category..."
              className="textarea w-full rounded-2xl border border-white/15 bg-[#16241A] text-sm text-white placeholder:text-white/35 focus:border-[#A3E635] focus:outline-none"
              rows={3}
            />
            {errors.description && (
              <p className="mt-1.5 text-xs font-medium text-[#FCA5A5]">
                {errors.description.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/75">
              Accepted examples
            </label>
            <input
              {...register("acceptedExamples")}
              placeholder="Bottles, containers, cardboard (comma separated)"
              className="input w-full rounded-2xl border border-white/15 bg-[#16241A] text-sm text-white placeholder:text-white/35 focus:border-[#A3E635] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/75">
              Category image
            </label>
            <div className="space-y-3 rounded-2xl border border-white/10 bg-[#16241A]/70 p-3">
              <Controller
                name="image"
                control={control}
                render={({ field }) => (
                  <>
                    <input
                      type="url"
                      value={field.value ?? ""}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      placeholder="https://... (paste existing image link)"
                      className="input w-full rounded-xl border border-white/15 bg-[#111C14] text-sm text-white placeholder:text-white/35 focus:border-[#A3E635] focus:outline-none"
                    />

                    <ImageUpload
                      value={field.value}
                      onChange={field.onChange}
                      folder="categories"
                    />

                    {field.value ? (
                      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#111C14]/80 p-2">
                        <img
                          src={field.value}
                          alt="Category preview"
                          className="h-12 w-12 rounded-lg object-cover"
                        />
                        <span className="truncate text-xs text-white/65">
                          {field.value}
                        </span>
                      </div>
                    ) : null}
                  </>
                )}
              />
            </div>
            {errors.image && (
              <p className="mt-1.5 text-xs font-medium text-[#FCA5A5]">
                {errors.image.message}
              </p>
            )}
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#16241A]/80 px-4 py-3 transition hover:border-[#A3E635]/40">
            <div>
              <span className="block text-sm font-semibold text-white">
                Active category
              </span>
              <span className="block text-xs text-white/60">
                Visible to customers when requesting a pickup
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
                "Create category"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
