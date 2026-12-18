"use client";

import { zodResolver } from "@hookform/resolvers/zod";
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

  async function onSubmit(values: CategoryFormValues) {
    const payload = {
      name: values.name,
      description: values.description,
      image: values.image,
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
    <div className="modal modal-open">
      <div className="modal-box max-w-lg">
        <h3 className="text-lg font-bold">
          {isEdit ? "Edit category" : "Add category"}
        </h3>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-3">
          <div>
            <input
              {...register("name")}
              placeholder="Category name"
              className="input w-full"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-error">{errors.name.message}</p>
            )}
          </div>

          <div>
            <textarea
              {...register("description")}
              placeholder="Short description"
              className="textarea w-full"
              rows={3}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-error">
                {errors.description.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Price per kg (৳)
            </label>
            <input
              type="number"
              step="0.01"
              {...register("pricePerKg", { valueAsNumber: true })}
              className="input w-full"
            />
            {errors.pricePerKg && (
              <p className="mt-1 text-sm text-error">
                {errors.pricePerKg.message}
              </p>
            )}
          </div>

          <div>
            <input
              {...register("acceptedExamples")}
              placeholder="Accepted waste examples (comma separated)"
              className="input w-full"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Category image
            </label>
            <Controller
              name="image"
              control={control}
              render={({ field }) => (
                <ImageUpload
                  value={field.value}
                  onChange={field.onChange}
                  folder="categories"
                />
              )}
            />
            {errors.image && (
              <p className="mt-1 text-sm text-error">{errors.image.message}</p>
            )}
          </div>

          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              {...register("isActive")}
              className="toggle toggle-primary"
            />
            <span className="text-sm">Active (visible to customers)</span>
          </label>

          <div className="modal-action">
            <button
              type="button"
              className="btn"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="loading loading-spinner loading-sm" />
              ) : isEdit ? (
                "Save changes"
              ) : (
                "Create"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
