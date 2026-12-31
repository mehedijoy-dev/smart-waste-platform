"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import type { UserProfile } from "@/lib/types";

export default function OperatorProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<{ success?: boolean; user?: UserProfile }>("/api/me")
      .then((res) => {
        const u = res?.user ?? (res as unknown as UserProfile);
        if (!active || !u) return;
        setProfile(u);
        setName(u.name ?? "");
        setPhone(u.phone ?? "");
        setAddress(u.address ?? "");
      })
      .catch((err) => {
        if (active) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load profile",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedAddress = address.trim();

    if (!trimmedName) {
      toast.error("Full name is required");
      return;
    }

    setSaving(true);
    try {
      const res = await apiFetch<{ success?: boolean; user?: UserProfile }>(
        "/api/me",
        {
          method: "PATCH",
          body: JSON.stringify({
            name: trimmedName,
            phone: trimmedPhone,
            address: trimmedAddress,
          }),
        },
      );
      const updated = res?.user ?? (res as unknown as UserProfile);
      if (updated) {
        setProfile(updated);
        setName(updated.name ?? trimmedName);
        setPhone(updated.phone ?? trimmedPhone);
        setAddress(updated.address ?? trimmedAddress);
      }
      toast.success("Profile updated");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update profile",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl space-y-4">
        <div className="skeleton h-9 w-48" />
        <div className="skeleton h-80 w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Operator Profile</h1>
        <p className="text-sm opacity-70">
          Manage your operator contact details and assigned base address.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-box border border-base-300 bg-base-100 p-5 shadow-sm"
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
            value={profile?.role ?? "operator"}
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
          <label className="label text-sm font-medium">Base Address</label>
          <textarea
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Depot, road, area..."
            className="textarea textarea-bordered w-full"
          />
        </div>

        <button type="submit" disabled={saving} className="btn btn-primary">
          {saving ? "Saving..." : "Save changes"}
        </button>
      </form>
    </div>
  );
}
