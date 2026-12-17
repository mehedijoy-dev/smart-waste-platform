"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

export default function GoogleButton() {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/auth-redirect",
    });
    if (error) {
      toast.error(error.message || "Google login failed");
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className="btn w-full"
    >
      {loading ? (
        <span className="loading loading-spinner" />
      ) : (
        "Continue with Google"
      )}
    </button>
  );
}
