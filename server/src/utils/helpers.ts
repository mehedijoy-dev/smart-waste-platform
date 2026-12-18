import { randomBytes } from "node:crypto";

export function round2(value: number) {
  return Math.round(value * 100) / 100;
}

export function generateRequestNumber() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  return `REQ-${date}-${suffix}`;
}
