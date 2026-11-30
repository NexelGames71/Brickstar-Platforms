import { clsx, type ClassValue } from "clsx";

/**
 * Merge class names with clsx. Lightweight alternative to clsx + tailwind-merge.
 * We keep it simple since our tokens are well-scoped and conflicts are rare.
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * Validate an external URL is safe (http/https only).
 */
export function isValidExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Format a date string for display.
 */
export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}
