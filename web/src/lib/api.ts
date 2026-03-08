/* ------------------------------------------------------------------ *
 *  Typed API client for the REST backend.                             *
 *  Base URL and API key are configured via .env (VITE_ prefix).      *
 * ------------------------------------------------------------------ */
import { appConfig } from "../config/appConfig";


const BASE_URL: string =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
  appConfig.BASE_URL;

const API_KEY: string =
  (import.meta.env.VITE_API_KEY as string | undefined) ??
  appConfig.API_KEY;

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": API_KEY,
      ...(init.headers as Record<string, string> | undefined),
    },
  });

  if (res.status === 204) return undefined as T;

  const data: unknown = await res.json().catch(() => ({}));

  if (!res.ok) {
    const detail =
      (data as { detail?: string } | undefined)?.detail ??
      `Request failed (${res.status})`;
    throw new Error(detail);
  }

  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: "POST", body: JSON.stringify(body) }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "PUT",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};
