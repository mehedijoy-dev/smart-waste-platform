"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { queueAuthToast } from "@/components/AuthToastListener";
import { authClient } from "@/lib/auth-client";
import { registerSchema, type RegisterValues } from "@/lib/validations";

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.5-1.14 2.77-2.4 3.62v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.88-3.01c-1.08.72-2.45 1.16-4.06 1.16-3.12 0-5.77-2.11-6.72-4.96H1.21v3.1C3.19 21.3 7.26 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.62H1.21A11.98 11.98 0 0 0 0 12c0 1.93.46 3.76 1.21 5.38l4.07-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.26 0 3.19 2.7 1.21 6.62l4.07 3.1c.95-2.85 3.6-4.97 6.72-4.97Z"
      />
    </svg>
  );
}

function AuthIllustration() {
  return (
    <div className="relative mt-8 overflow-hidden rounded-2xl border border-[#1F3124] bg-[#0B130E] p-4">
      <svg
        viewBox="0 0 420 210"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full"
        aria-hidden="true"
      >
        <path
          d="M0 42H420M0 84H420M0 126H420M0 168H420M84 0V210M168 0V210M252 0V210M336 0V210"
          stroke="#1F3124"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <circle
          cx="124"
          cy="106"
          r="66"
          stroke="#A3E635"
          strokeOpacity="0.22"
          strokeWidth="1.5"
          strokeDasharray="5 5"
        />
        <circle
          cx="124"
          cy="106"
          r="44"
          fill="#122116"
          stroke="#A3E635"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        <path d="M124 78L135 96H113L124 78Z" fill="#A3E635" />
        <path
          d="M101 114C101 102.5 110.3 93.2 121.8 93.2"
          stroke="#BEF264"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M147 114C147 125.5 137.7 134.8 126.2 134.8"
          stroke="#34D399"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path d="M106 127L117 135L103 141L106 127Z" fill="#34D399" />
        <path
          d="M196 106H236"
          stroke="#A3E635"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        <circle cx="236" cy="106" r="4" fill="#A3E635" />
        <rect
          x="248"
          y="38"
          width="144"
          height="42"
          rx="12"
          fill="#111C14"
          stroke="#26382B"
        />
        <circle cx="268" cy="59" r="6" fill="#A3E635" />
        <rect
          x="284"
          y="53"
          width="66"
          height="5"
          rx="2.5"
          fill="#E2E8F0"
          fillOpacity="0.85"
        />
        <rect
          x="284"
          y="63"
          width="42"
          height="4"
          rx="2"
          fill="#A3E635"
          fillOpacity="0.7"
        />
        <rect
          x="248"
          y="90"
          width="144"
          height="42"
          rx="12"
          fill="#111C14"
          stroke="#26382B"
        />
        <circle cx="268" cy="111" r="6" fill="#34D399" />
        <rect
          x="284"
          y="105"
          width="76"
          height="5"
          rx="2.5"
          fill="#E2E8F0"
          fillOpacity="0.85"
        />
        <rect
          x="284"
          y="115"
          width="54"
          height="4"
          rx="2"
          fill="#34D399"
          fillOpacity="0.7"
        />
        <rect
          x="248"
          y="142"
          width="144"
          height="40"
          rx="12"
          fill="#132217"
          stroke="#A3E635"
          strokeOpacity="0.35"
        />
        <path
          d="M264 162L269 167L278 157"
          stroke="#A3E635"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="288"
          y="159"
          width="84"
          height="6"
          rx="3"
          fill="#A3E635"
          fillOpacity="0.9"
        />
      </svg>
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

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
    queueAuthToast("success", "Account created successfully");
    router.refresh();
    window.location.assign("/auth-redirect");
  }

  async function handleGoogleRegister() {
    setGoogleLoading(true);
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/auth-redirect",
    });
    if (error) {
      setGoogleLoading(false);
      toast.error(error.message || "Google sign-in failed");
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-md overflow-hidden rounded-3xl border border-[#1F3124] bg-[#0B120D] text-white shadow-2xl md:max-w-none md:grid-cols-2">
      <div className="relative hidden flex-col justify-between border-r border-[#1F3124] bg-[#0F1912] p-8 md:flex sm:p-11">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-[#A3E635]/10 blur-3xl"
        />
        <div className="relative">
          <span className="text-xs font-bold tracking-[0.22em] text-[#A3E635] uppercase">
            ECOCOLLECT
          </span>
          <h2 className="mt-4 text-3xl leading-[1.15] font-extrabold tracking-tight text-white sm:text-4xl">
            Sort at the <span className="text-[#A3E635]">source.</span> Recycle{" "}
            <span className="text-[#34D399]">smarter.</span>
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/65">
            Create a customer account to schedule doorstep pickups, verify
            weights, and track recycling logs.
          </p>
          <AuthIllustration />
        </div>
        <p className="relative mt-6 text-xs text-white/45">
          Instant booking • Transparent rates • Verified recovery
        </p>
      </div>

      <div className="flex flex-col justify-center bg-[#0D1510] p-6 sm:p-11">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-white/65">
          Register as a customer to request waste pickup.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="name"
              className="mb-1.5 block text-xs font-semibold text-white/85"
            >
              Full name
            </label>
            <input
              id="name"
              {...register("name")}
              autoComplete="name"
              placeholder="Your full name"
              className={`h-11 w-full rounded-xl border bg-[#111C14] px-3.5 text-sm text-white placeholder:text-white/35 transition focus:border-[#A3E635] focus:outline-none ${
                errors.name ? "border-red-500" : "border-[#26382B]"
              }`}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-semibold text-white/85"
              >
                Email
              </label>
              <input
                id="email"
                {...register("email")}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className={`h-11 w-full rounded-xl border bg-[#111C14] px-3.5 text-sm text-white placeholder:text-white/35 transition focus:border-[#A3E635] focus:outline-none ${
                  errors.email ? "border-red-500" : "border-[#26382B]"
                }`}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-1.5 block text-xs font-semibold text-white/85"
              >
                Phone number
              </label>
              <input
                id="phone"
                {...register("phone")}
                type="tel"
                autoComplete="tel"
                placeholder="01XXXXXXXXX"
                className={`h-11 w-full rounded-xl border bg-[#111C14] px-3.5 text-sm text-white placeholder:text-white/35 transition focus:border-[#A3E635] focus:outline-none ${
                  errors.phone ? "border-red-500" : "border-[#26382B]"
                }`}
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-semibold text-white/85"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Create password"
                  className={`h-11 w-full rounded-xl border bg-[#111C14] pr-10 pl-3.5 text-sm text-white placeholder:text-white/35 transition focus:border-[#A3E635] focus:outline-none ${
                    errors.password ? "border-red-500" : "border-[#26382B]"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-white/50 transition hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block text-xs font-semibold text-white/85"
              >
                Confirm password
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  {...register("confirmPassword")}
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Repeat password"
                  className={`h-11 w-full rounded-xl border bg-[#111C14] pr-10 pl-3.5 text-sm text-white placeholder:text-white/35 transition focus:border-[#A3E635] focus:outline-none ${
                    errors.confirmPassword
                      ? "border-red-500"
                      : "border-[#26382B]"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={
                    showConfirm
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-white/50 transition hover:text-white"
                >
                  {showConfirm ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn mt-1 h-11 w-full rounded-xl border-0 bg-[#A3E635] text-sm font-bold text-[#111C14] transition hover:bg-[#BEF264] disabled:opacity-60"
          >
            {isSubmitting ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              "Register"
            )}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#1F3124]" />
          <span className="text-xs text-white/45">or</span>
          <div className="h-px flex-1 bg-[#1F3124]" />
        </div>

        <button
          type="button"
          disabled={googleLoading}
          onClick={handleGoogleRegister}
          className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-white/25 bg-transparent text-sm font-semibold text-white transition hover:border-[#A3E635] hover:bg-white/5 disabled:opacity-60"
        >
          {googleLoading ? (
            <span className="loading loading-spinner loading-sm" />
          ) : (
            <>
              <GoogleMark />
              <span>Continue with Google</span>
            </>
          )}
        </button>

        <p className="mt-5 text-center text-xs text-white/60">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#A3E635] transition hover:text-[#BEF264]"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
