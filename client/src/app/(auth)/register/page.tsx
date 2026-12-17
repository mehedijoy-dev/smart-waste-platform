"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { registerSchema, type RegisterValues } from "@/lib/validations";
import GoogleButton from "@/components/GoogleButton";
export default function RegisterPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(values: RegisterValues) {
    const { error } = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      phone: values.phone,
    });
    if (error) {
      toast.error(error.message || "Registration failed");
      return;
    }
    toast.success("Account created successfully");
    router.push("/auth-redirect");
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Create your account</h1>
      <p className="text-sm opacity-70">
        Register as a customer to request waste pickup.
      </p>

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
        <div>
          <input
            {...register("password")}
            type="password"
            placeholder="Password"
            className="input w-full"
          />
          {errors.password && (
            <p className="mt-1 text-sm text-error">{errors.password.message}</p>
          )}
        </div>
        <div>
          <input
            {...register("confirmPassword")}
            type="password"
            placeholder="Confirm password"
            className="input w-full"
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-sm text-error">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-primary w-full"
        >
          {isSubmitting ? (
            <span className="loading loading-spinner" />
          ) : (
            "Register"
          )}
        </button>
      </form>
      <div className="divider text-sm">OR</div>
      <GoogleButton />
      <p className="mt-4 text-center text-sm">
        Already have an account?{" "}
        <Link href="/login" className="link link-primary">
          Login
        </Link>
      </p>
    </>
  );
}
