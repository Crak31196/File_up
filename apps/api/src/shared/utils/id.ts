import { randomBytes } from "node:crypto";

export function generateId(prefix: string): string {
  const timestamp = Date.now().toString(36);
  const random = randomBytes(8).toString("hex");
  return `${prefix}_${timestamp}${random}`;
}
