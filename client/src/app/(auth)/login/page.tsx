"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { loginSchema, type LoginValues } from "@/lib/validations";
import GoogleButton from "@/components/GoogleButton";
export default function LoginPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginValues) {
    const { error } = await authClient.signIn.email(values);
    if (error) {
      toast.error(error.message || "Invalid email or password");
      return;
    }
    toast.success("Logged in successfully");
    router.push("/auth-redirect");
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Welcome back</h1>
      <p className="text-sm opacity-70">
        Login to manage your waste collection requests.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-3">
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
            {...register("password")}
            type="password"
            placeholder="Password"
            className="input w-full"
          />
          {errors.password && (
            <p className="mt-1 text-sm text-error">{errors.password.message}</p>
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
            "Login"
          )}
        </button>
      </form>
      <div className="divider text-sm">OR</div>
      <GoogleButton />

      <p className="mt-4 text-center text-sm">
        New here?{" "}
        <Link href="/register" className="link link-primary">
          Create an account
        </Link>
      </p>
    </>
  );
}
