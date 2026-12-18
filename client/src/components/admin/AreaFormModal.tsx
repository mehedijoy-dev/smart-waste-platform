"use client";

import { zodResolver } from "@hookform/resolvers/zod";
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
    <div className="modal modal-open">
      <div className="modal-box max-w-lg">
        <h3 className="text-lg font-bold">
          {isEdit ? "Edit area" : "Add service area"}
        </h3>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-3">
          <div>
            <input
              {...register("name")}
              placeholder="Area name"
              className="input w-full"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-error">{errors.name.message}</p>
            )}
          </div>
          <div>
            <input
              {...register("city")}
              placeholder="City or district"
              className="input w-full"
            />
            {errors.city && (
              <p className="mt-1 text-sm text-error">{errors.city.message}</p>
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
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              {...register("isActive")}
              className="toggle toggle-primary"
            />
            <span className="text-sm">
              Active (customers can request pickup here)
            </span>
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
