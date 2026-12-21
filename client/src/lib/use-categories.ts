"use client";

import { useEffect, useState } from "react";
import type { Category } from "./types";

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed");
        return res.json();
      })
      .then((json) => setCategories(json.data as Category[]))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return { categories, loading, error };
}
