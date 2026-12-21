"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import type { Operator } from "@/lib/types";
import {
  operatorCreateSchema,
  operatorEditSchema,
  type OperatorFormValues,
} from "@/lib/validations";

interface Props {
  operator: Operator | null;
  onClose: () => void;
  onSaved: () => void;
}

export default function OperatorFormModal({
  operator,
  onClose,
  onSaved,
}: Props) {
  const isEdit = Boolean(operator);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<OperatorFormValues>({
    resolver: zodResolver(isEdit ? operatorEditSchema : operatorCreateSchema),
    defaultValues: {
      name: operator?.name ?? "",
      email: operator?.email ?? "",
      phone: operator?.phone ?? "",
      password: "",
      isActive: operator?.isActive ?? true,
    },
  });

  async function onSubmit(values: OperatorFormValues) {
    try {
      if (isEdit) {
        await apiFetch(`/api/admin/operators/${operator!._id}`, {
          method: "PATCH",
          body: JSON.stringify({
            name: values.name,
            phone: values.phone,
            isActive: values.isActive,
          }),
        });
      } else {
        await apiFetch("/api/admin/operators", {
          method: "POST",
          body: JSON.stringify({
            name: values.name,
            email: values.email,
            phone: values.phone,
            password: values.password,
          }),
        });
      }
      toast.success(isEdit ? "Operator updated" : "Operator account created");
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
          {isEdit ? "Edit operator" : "Add operator"}
        </h3>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-3">
          <div>
            <input
              {...register("name")}
              placeholder="Full name"
              className="input w-full"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-error">{errors.name.message}</p>
            )}
          </div>

          <div>
            <input
              {...register("email")}
              type="email"
              placeholder="Email address"
              className="input w-full"
              disabled={isEdit}
            />
            {errors.email && (
              <p className="mt-1 text-sm text-error">{errors.email.message}</p>
            )}
          </div>

          <div>
            <input
              {...register("phone")}
              placeholder="Phone number (01XXXXXXXXX)"
              className="input w-full"
            />
            {errors.phone && (
              <p className="mt-1 text-sm text-error">{errors.phone.message}</p>
            )}
          </div>

          {!isEdit && (
            <div>
              <input
                {...register("password")}
                placeholder="Temporary password"
                className="input w-full"
              />
              <p className="mt-1 text-xs opacity-70">
                Share this password with the operator. It is shown here so you
                can copy it.
              </p>
              {errors.password && (
                <p className="mt-1 text-sm text-error">
                  {errors.password.message}
                </p>
              )}
            </div>
          )}

          {isEdit && (
            <div>
              <label className="mb-1 block text-sm font-medium">
                Account status
              </label>
              <Controller
                name="isActive"
                control={control}
                render={({ field }) => (
                  <select
                    className="select w-full"
                    value={String(field.value)}
                    onChange={(e) => field.onChange(e.target.value === "true")}
                  >
                    <option value="true">
                      Active (can log in and receive requests)
                    </option>
                    <option value="false">
                      Inactive (blocked from logging in)
                    </option>
                  </select>
                )}
              />
            </div>
          )}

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
                "Create operator"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
