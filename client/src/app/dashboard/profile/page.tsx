"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { UserProfile } from "@/lib/types";

export default function DashboardProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{
    type: "ok" | "err";
    msg: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiFetch<{ success?: boolean; user?: UserProfile }>(
          "/me",
        );
        const u = res?.user ?? (res as unknown as UserProfile);
        if (!active || !u) return;
        setProfile(u);
        setName(u.name ?? "");
        setPhone(u.phone ?? "");
        setAddress(u.address ?? "");
      } catch (err) {
        if (active) {
          setStatus({
            type: "err",
            msg: err instanceof Error ? err.message : "প্রোফাইল লোড করা যায়নি।",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const res = await apiFetch<{ success?: boolean; user?: UserProfile }>(
        "/me",
        {
          method: "PATCH",
          body: JSON.stringify({ name, phone, address }),
        },
      );
      const updated = res?.user ?? (res as unknown as UserProfile);
      setProfile(updated);
      setStatus({ type: "ok", msg: "প্রোফাইল আপডেট হয়েছে।" });
    } catch (err) {
      setStatus({
        type: "err",
        msg: err instanceof Error ? err.message : "আপডেট করতে সমস্যা হয়েছে।",
      });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="p-6 text-sm opacity-70">Loading profile...</div>;
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Profile</h1>
        <p className="text-sm opacity-70">
          Manage your account details and pickup address.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-base-300 bg-base-100 p-5"
      >
        <div>
          <label className="label text-sm font-medium">Email</label>
          <input
            type="email"
            value={profile?.email ?? ""}
            disabled
            className="input input-bordered w-full bg-base-200"
          />
        </div>

        <div>
          <label className="label text-sm font-medium">Role</label>
          <input
            type="text"
            value={profile?.role ?? "customer"}
            disabled
            className="input input-bordered w-full bg-base-200"
          />
        </div>

        <div>
          <label className="label text-sm font-medium">Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="input input-bordered w-full"
          />
        </div>

        <div>
          <label className="label text-sm font-medium">Phone</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="01XXXXXXXXX"
            className="input input-bordered w-full"
          />
        </div>

        <div>
          <label className="label text-sm font-medium">Pickup Address</label>
          <textarea
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="House, road, area..."
            className="textarea textarea-bordered w-full"
          />
        </div>

        {status && (
          <p
            className={`text-sm ${status.type === "ok" ? "text-success" : "text-error"}`}
          >
            {status.msg}
          </p>
        )}

        <button type="submit" disabled={saving} className="btn btn-primary">
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
