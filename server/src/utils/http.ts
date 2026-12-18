import type { z } from "zod";

export function firstError(error: z.ZodError) {
  const issue = error.issues[0];
  const field = issue.path.join(".");
  return field ? `${field}: ${issue.message}` : issue.message;
}

export function isDuplicate(error: unknown) {
  return (error as { code?: number })?.code === 11000;
}
