"use client";

import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";

const MAX_SIZE = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

interface Props {
  value?: string;
  onChange: (url: string) => void;
  folder: "categories" | "profiles" | "waste" | "proofs";
  label?: string;
}

export default function ImageUpload({
  value,
  onChange,
  folder,
  label = "Upload image",
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!TYPES.includes(file.type)) {
      toast.error("Only JPG, PNG or WEBP images are allowed");
      return;
    }
    if (file.size > MAX_SIZE) {
      toast.error("Image must be 5MB or smaller");
      return;
    }

    const formData = new FormData();
    formData.append("folder", folder);
    formData.append("image", file);

    setUploading(true);
    try {
      const data = await apiFetch<{ url: string }>("/api/upload", {
        method: "POST",
        body: formData,
      });
      onChange(data.url);
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={value}
          alt="Preview"
          className="h-32 w-32 rounded-box object-cover"
        />
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFile}
      />
      <div className="flex gap-2">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? (
            <span className="loading loading-spinner loading-xs" />
          ) : (
            label
          )}
        </button>
        {value && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onChange("")}
          >
            Remove
          </button>
        )}
      </div>
    </div>
  );
}
