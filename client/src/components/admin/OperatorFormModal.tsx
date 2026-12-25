"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Shield, X } from "lucide-react";
import { useEffect } from "react";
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

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !isSubmitting) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, isSubmitting]);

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
    <div
      className="modal modal-open bg-[#090F0B]/75 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="modal-box relative max-w-lg overflow-hidden rounded-3xl border border-[#1F3124] bg-[#111C14] p-6 text-white shadow-[0_28px_70px_-20px_rgba(0,0,0,0.85)] sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#A3E635]/15 blur-3xl" />

        <div className="relative flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/35 bg-[#A3E635]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A3E635]">
              <Shield className="h-3 w-3" />
              Field operations
            </div>
            <h3 className="mt-2.5 text-xl font-bold tracking-tight text-white">
              {isEdit ? "Edit operator" : "Add operator"}
            </h3>
            <p className="mt-1 text-xs text-white/65">
              {isEdit
                ? "Update contact details or login access."
                : "Provision a new operator account for pickup dispatch."}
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
              Full name
            </label>
            <input
              {...register("name")}
              placeholder="Full name"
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
              Email address
            </label>
            <input
              {...register("email")}
              type="email"
              placeholder="operator@ecocollect.com"
              className="input w-full rounded-2xl border border-white/15 bg-[#16241A] text-sm text-white placeholder:text-white/35 focus:border-[#A3E635] focus:outline-none disabled:opacity-55"
              disabled={isEdit}
            />
            {errors.email && (
              <p className="mt-1.5 text-xs font-medium text-[#FCA5A5]">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/75">
              Phone number
            </label>
            <input
              {...register("phone")}
              placeholder="01XXXXXXXXX"
              className="input w-full rounded-2xl border border-white/15 bg-[#16241A] text-sm text-white placeholder:text-white/35 focus:border-[#A3E635] focus:outline-none"
            />
            {errors.phone && (
              <p className="mt-1.5 text-xs font-medium text-[#FCA5A5]">
                {errors.phone.message}
              </p>
            )}
          </div>

          {!isEdit && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/75">
                Temporary password
              </label>
              <input
                {...register("password")}
                placeholder="Temporary password"
                className="input w-full rounded-2xl border border-white/15 bg-[#16241A] text-sm text-white placeholder:text-white/35 focus:border-[#A3E635] focus:outline-none"
              />
              <p className="mt-1.5 text-xs text-white/60">
                Share this password with the operator. It is shown here so you
                can copy it.
              </p>
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-[#FCA5A5]">
                  {errors.password.message}
                </p>
              )}
            </div>
          )}

          {isEdit && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/75">
                Account status
              </label>
              <Controller
                name="isActive"
                control={control}
                render={({ field }) => (
                  <select
                    className="select w-full rounded-2xl border border-white/15 bg-[#16241A] text-sm text-white focus:border-[#A3E635] focus:outline-none"
                    value={String(field.value)}
                    onChange={(e) => field.onChange(e.target.value === "true")}
                  >
                    <option value="true" className="bg-[#111C14] text-white">
                      Active (can log in and receive requests)
                    </option>
                    <option value="false" className="bg-[#111C14] text-white">
                      Inactive (blocked from logging in)
                    </option>
                  </select>
                )}
              />
            </div>
          )}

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
                "Create operator"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
