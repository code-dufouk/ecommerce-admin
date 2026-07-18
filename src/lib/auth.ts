import { useSyncExternalStore } from "react";
import { refreshAccessToken } from "@/lib/auth-api";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

let accessToken: string | null = null;
let status: AuthStatus = "loading";
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((listener) => listener());
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function getStatus(): AuthStatus {
  return status;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setAuthenticated(token: string): void {
  accessToken = token;
  status = "authenticated";
  notify();
}

export function setUnauthenticated(): void {
  accessToken = null;
  status = "unauthenticated";
  notify();
}

let refreshPromise: Promise<string | null> | null = null;

// Dedupes concurrent 401s (and the app-boot refresh) into a single call.
export function ensureFreshToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = refreshAccessToken()
      .then((res) => {
        setAuthenticated(res.accessToken);
        return res.accessToken;
      })
      .catch(() => {
        setUnauthenticated();
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export function useAuthStatus(): AuthStatus {
  return useSyncExternalStore(subscribe, getStatus);
}
