/**
 * Shared FACEIT API configuration for server-side API routes.
 * Centralizes API key, headers, base URL, and error handling
 * so individual route handlers stay lean and consistent.
 */

import { FACEIT_API_BASE } from "@/constants/api";

const API_KEY = process.env.FACEIT_API_KEY;

export { FACEIT_API_BASE };

export const FACEIT_HEADERS: HeadersInit = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${API_KEY}`,
};

/** Logs FACEIT API errors with the endpoint path for easier debugging. */
export function logApiError(endpoint: string, status: number, error?: unknown): void {
  console.error(`[FACEIT API] ${endpoint} failed with status ${status}`, error ?? "");
}
