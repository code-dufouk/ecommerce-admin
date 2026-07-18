# HttpOnly-Cookie Refresh Token + In-Memory Access Token — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace `localStorage`-based access+refresh token storage with an in-memory access token and a (backend-issued, out of scope here) HttpOnly refresh cookie, so JS can never read the refresh token and the access token doesn't survive a reload/XSS dump.

**Architecture:** `src/lib/auth.ts` becomes a plain module-level store (`accessToken` + `status: loading|authenticated|unauthenticated`) with a `subscribe`/`useSyncExternalStore` hook for React consumers, readable directly by non-React fetch interceptors (`http.ts`, `client.ts`). A new `AuthProvider` runs one bootstrap refresh call on mount and gates rendering until it resolves.

**Tech Stack:** React 19, TypeScript 5.9 (strict), Vite 7, wouter v3, openapi-fetch. No test runner in this repo — verification is `npm run typecheck` + `npm run build` + manual smoke, per this project's existing convention (see `specs/002-view-inventory-stock/plan.md` Technical Context).

## Global Constraints

- Scope is `delzy_admin` (frontend) only — see `docs/superpowers/specs/2026-07-18-jwt-cookie-auth-design.md`. Do NOT touch `../delzy_backend`.
- No new dependencies.
- This is a tightly-coupled, multi-file refactor: `auth.ts` (the store) and `auth-api.ts` (the fetch calls it wraps) must land together in Task 1, since `auth.ts` imports types/functions from `auth-api.ts`. Until later tasks land, `npm run typecheck` will show errors in files this plan hasn't reached yet (they still import removed exports like `getRefreshToken`/`clearTokens`/`setTokens`/`isAuthenticated`). Each task's verification step calls out exactly which errors are expected at that point. By Task 8 the whole project typechecks clean.
- Verification per task: `npm run typecheck` (from repo root: `cd /home/mave/projects/ecommerce_project/delzy_admin && npm run typecheck`). Final task adds `npm run build`.

---

### Task 1: Rewrite `auth-api.ts` contract + `auth.ts` store

**Files:**
- Modify: `src/lib/auth-api.ts` (full rewrite, 31 lines → new contract)
- Modify: `src/lib/auth.ts` (full rewrite, 51 lines → module store + hook)

**Interfaces:**
- Produces (consumed by all later tasks):
  - `src/lib/auth-api.ts`: `login(email: string, password: string): Promise<AuthResponse>` where `AuthResponse = { accessToken: string }`; `refreshAccessToken(): Promise<RefreshResponse>` where `RefreshResponse = { accessToken: string }` (no params); `logout(): Promise<void>`
  - `src/lib/auth.ts`: `type AuthStatus = "loading" | "authenticated" | "unauthenticated"`; `getAccessToken(): string | null`; `getStatus(): AuthStatus`; `subscribe(listener: () => void): () => void`; `setAuthenticated(token: string): void`; `setUnauthenticated(): void`; `ensureFreshToken(): Promise<string | null>`; `useAuthStatus(): AuthStatus`

- [ ] **Step 1: Rewrite `src/lib/auth-api.ts`**

```typescript
const API_BASE = `${import.meta.env.VITE_API_BASE_URL}/api/auth`;

export interface AuthResponse {
  accessToken: string;
}

export interface RefreshResponse {
  accessToken: string;
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/login`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(res.status === 400 || res.status === 401 ? "Invalid email or password" : "Sign-in failed");
  return res.json();
}

export async function refreshAccessToken(): Promise<RefreshResponse> {
  const res = await fetch(`${API_BASE}/refresh`, {
    method: "POST",
    credentials: "include",
  });
  if (!res.ok) throw new Error("Refresh failed");
  return res.json();
}

export async function logout(): Promise<void> {
  await fetch(`${API_BASE}/logout`, {
    method: "POST",
    credentials: "include",
  }).catch(() => {});
}
```

- [ ] **Step 2: Rewrite `src/lib/auth.ts`**

```typescript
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
```

- [ ] **Step 3: Verify typecheck**

Run: `npm run typecheck`
Expected: Errors ONLY in `src/lib/http.ts`, `src/lib/client.ts`, `src/components/require-auth.tsx`, `src/pages/login.tsx`, `src/components/layout.tsx` — each complaining about importing removed names (`getRefreshToken`, `clearTokens`, `setTokens`, `isAuthenticated`) from `@/lib/auth`. No errors in `auth.ts` or `auth-api.ts` themselves. These clear as later tasks land.

- [ ] **Step 4: Commit**

```bash
git add src/lib/auth-api.ts src/lib/auth.ts
git commit -m "feat(auth): move token store in-memory, refresh via cookie"
```

---

### Task 2: Update `http.ts` fetch wrapper

**Files:**
- Modify: `src/lib/http.ts` (full rewrite, 23 lines)

**Interfaces:**
- Consumes: `getAccessToken()`, `ensureFreshToken()`, `setUnauthenticated()` from `@/lib/auth` (Task 1)
- Produces: `authFetch(input: string, init?: RequestInit): Promise<Response>` (unchanged signature — no callers need updating)

- [ ] **Step 1: Rewrite `src/lib/http.ts`**

```typescript
import { getAccessToken, ensureFreshToken, setUnauthenticated } from "@/lib/auth";

function withAuthHeader(init: RequestInit, token: string | null): HeadersInit {
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return headers;
}

// fetch() wrapper that attaches the access token and retries once after a
// silent refresh on 401. Redirects to /login if the refresh fails.
export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(input, { ...init, headers: withAuthHeader(init, getAccessToken()) });
  if (res.status !== 401) return res;

  const newToken = await ensureFreshToken();
  if (!newToken) {
    setUnauthenticated();
    window.location.assign("/login");
    return res;
  }
  return fetch(input, { ...init, headers: withAuthHeader(init, newToken) });
}
```

- [ ] **Step 2: Verify typecheck**

Run: `npm run typecheck`
Expected: `src/lib/http.ts` no longer errors. Errors remain only in `src/lib/client.ts`, `src/components/require-auth.tsx`, `src/pages/login.tsx`, `src/components/layout.tsx`.

- [ ] **Step 3: Commit**

```bash
git add src/lib/http.ts
git commit -m "feat(auth): update authFetch for in-memory token store"
```

---

### Task 3: Update `client.ts` typed fetch client

**Files:**
- Modify: `src/lib/client.ts` (full rewrite, 40 lines)

**Interfaces:**
- Consumes: `getAccessToken()`, `ensureFreshToken()`, `setUnauthenticated()` from `@/lib/auth` (Task 1)
- Produces: `client` (openapi-fetch instance) — unchanged shape, all existing callers unaffected

- [ ] **Step 1: Rewrite `src/lib/client.ts`**

```typescript
import createClient from "openapi-fetch";
import type { paths } from "@/lib/api-schema";
import { getAccessToken, ensureFreshToken, setUnauthenticated } from "@/lib/auth";

// Typed fetch client. Paths in api-schema.d.ts are absolute (/api/...),
// so baseUrl is the server root only — no path suffix.
export const client = createClient<paths>({
  baseUrl: import.meta.env.VITE_API_BASE_URL,
});

// Requests are cloned in onRequest (before the body stream is consumed) so a
// 401 can be retried once with a refreshed token.
const retryClones = new Map<string, Request>();

client.use({
  onRequest({ request, id }) {
    const token = getAccessToken();
    if (token) request.headers.set("Authorization", `Bearer ${token}`);
    retryClones.set(id, request.clone());
    return request;
  },
  async onResponse({ id, response }) {
    const original = retryClones.get(id);
    retryClones.delete(id);

    if (response.status !== 401 || !original) return response;

    const newToken = await ensureFreshToken();
    if (!newToken) {
      setUnauthenticated();
      window.location.assign("/login");
      return response;
    }

    const retryReq = original.clone();
    retryReq.headers.set("Authorization", `Bearer ${newToken}`);
    return fetch(retryReq);
  },
});
```

- [ ] **Step 2: Verify typecheck**

Run: `npm run typecheck`
Expected: `src/lib/client.ts` no longer errors. Errors remain only in `src/components/require-auth.tsx`, `src/pages/login.tsx`, `src/components/layout.tsx`.

- [ ] **Step 3: Commit**

```bash
git add src/lib/client.ts
git commit -m "feat(auth): update typed client for in-memory token store"
```

---

### Task 4: Update `RequireAuth` guard

**Files:**
- Modify: `src/components/require-auth.tsx` (full rewrite, 14 lines)

**Interfaces:**
- Consumes: `useAuthStatus()` from `@/lib/auth` (Task 1)
- Produces: `RequireAuth` component — unchanged props (`{ children: React.ReactNode }`), unchanged usage at every call site in `App.tsx`

- [ ] **Step 1: Rewrite `src/components/require-auth.tsx`**

```typescript
import React from "react";
import { Redirect, useLocation } from "wouter";
import { useAuthStatus } from "@/lib/auth";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const status = useAuthStatus();

  if (status !== "authenticated") {
    return <Redirect to={`/login?next=${encodeURIComponent(location)}`} />;
  }

  return <>{children}</>;
}
```

- [ ] **Step 2: Verify typecheck**

Run: `npm run typecheck`
Expected: `src/components/require-auth.tsx` no longer errors. Errors remain only in `src/pages/login.tsx`, `src/components/layout.tsx`.

- [ ] **Step 3: Commit**

```bash
git add src/components/require-auth.tsx
git commit -m "feat(auth): drive RequireAuth from reactive auth status"
```

---

### Task 5: Add `AuthProvider` bootstrap gate

**Files:**
- Create: `src/components/auth-provider.tsx`

**Interfaces:**
- Consumes: `ensureFreshToken()`, `useAuthStatus()` from `@/lib/auth` (Task 1)
- Produces: `AuthProvider` component (`{ children: React.ReactNode }`) — consumed by Task 8 (`App.tsx`)

- [ ] **Step 1: Create `src/components/auth-provider.tsx`**

```typescript
import React, { useEffect } from "react";
import { ensureFreshToken, useAuthStatus } from "@/lib/auth";

let bootstrapped = false;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const status = useAuthStatus();

  useEffect(() => {
    if (bootstrapped) return;
    bootstrapped = true;
    ensureFreshToken();
  }, []);

  if (status === "loading") {
    return <div className="h-screen w-screen" />;
  }

  return <>{children}</>;
}
```

- [ ] **Step 2: Verify typecheck**

Run: `npm run typecheck`
Expected: No errors in `src/components/auth-provider.tsx`. Errors remain only in `src/pages/login.tsx`, `src/components/layout.tsx` (unchanged from Task 4 — this file isn't wired into `App.tsx` yet, that's Task 8).

- [ ] **Step 3: Commit**

```bash
git add src/components/auth-provider.tsx
git commit -m "feat(auth): add AuthProvider bootstrap gate"
```

---

### Task 6: Update login page

**Files:**
- Modify: `src/pages/login.tsx:1-5` (imports), `src/pages/login.tsx:38-41` (`handleSubmit` success path)

**Interfaces:**
- Consumes: `login()` from `@/lib/auth-api` (Task 1, now returns `{ accessToken }`), `setAuthenticated()` from `@/lib/auth` (Task 1)

- [ ] **Step 1: Update imports in `src/pages/login.tsx`**

Replace:
```typescript
import { login } from "@/lib/auth-api";
import { setTokens } from "@/lib/auth";
```
With:
```typescript
import { login } from "@/lib/auth-api";
import { setAuthenticated } from "@/lib/auth";
```

- [ ] **Step 2: Update `handleSubmit` success path in `src/pages/login.tsx`**

Replace:
```typescript
      const tokens = await login(email.trim(), password);
      setTokens(tokens);
      navigate(searchParams.get("next") || "/admin/products", { replace: true });
```
With:
```typescript
      const { accessToken } = await login(email.trim(), password);
      setAuthenticated(accessToken);
      navigate(searchParams.get("next") || "/admin/products", { replace: true });
```

- [ ] **Step 3: Verify typecheck**

Run: `npm run typecheck`
Expected: `src/pages/login.tsx` no longer errors. Errors remain only in `src/components/layout.tsx`.

- [ ] **Step 4: Commit**

```bash
git add src/pages/login.tsx
git commit -m "feat(auth): store access token in memory on login"
```

---

### Task 7: Update logout action in `layout.tsx`

**Files:**
- Modify: `src/components/layout.tsx:13` (import), `src/components/layout.tsx:32-40` (logout `NavItem`)

**Interfaces:**
- Consumes: `logout()` from `@/lib/auth-api` (Task 1), `setUnauthenticated()` from `@/lib/auth` (Task 1)

- [ ] **Step 1: Update import in `src/components/layout.tsx`**

Replace:
```typescript
import { clearTokens } from "@/lib/auth";
```
With:
```typescript
import { logout } from "@/lib/auth-api";
import { setUnauthenticated } from "@/lib/auth";
```

- [ ] **Step 2: Update the logout `NavItem` in `src/components/layout.tsx`**

Replace:
```typescript
  {
    kind: "action",
    label: "Logout",
    icon: <LogOut size={15} strokeWidth={2} />,
    onClick: () => {
      clearTokens();
      window.location.assign("/login");
    },
  },
```
With:
```typescript
  {
    kind: "action",
    label: "Logout",
    icon: <LogOut size={15} strokeWidth={2} />,
    onClick: () => {
      void (async () => {
        await logout();
        setUnauthenticated();
        window.location.assign("/login");
      })();
    },
  },
```

- [ ] **Step 3: Verify typecheck**

Run: `npm run typecheck`
Expected: No errors anywhere in the project. This is the first fully-clean typecheck since Task 1.

- [ ] **Step 4: Commit**

```bash
git add src/components/layout.tsx
git commit -m "feat(auth): call logout endpoint and clear in-memory token"
```

---

### Task 8: Wire `AuthProvider` into `App.tsx`, final verification

**Files:**
- Modify: `src/App.tsx:1-9` (imports), `src/App.tsx:81-92` (`App` component)

**Interfaces:**
- Consumes: `AuthProvider` from `@/components/auth-provider` (Task 5)

- [ ] **Step 1: Add import in `src/App.tsx`**

Replace:
```typescript
import { RequireAuth } from "@/components/require-auth";
```
With:
```typescript
import { RequireAuth } from "@/components/require-auth";
import { AuthProvider } from "@/components/auth-provider";
```

- [ ] **Step 2: Wrap `Router` with `AuthProvider` in `App.tsx`**

Replace:
```typescript
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
```
With:
```typescript
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
```

- [ ] **Step 3: Verify typecheck**

Run: `npm run typecheck`
Expected: PASS, no errors.

- [ ] **Step 4: Verify build**

Run: `npm run build`
Expected: PASS, build completes without errors.

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx
git commit -m "feat(auth): gate app render on cookie-based auth bootstrap"
```

- [ ] **Step 6: Manual smoke test (documents current limitation, doesn't block)**

Run `npm run dev`, open the app in a browser:
- Expected now (backend NOT yet updated): login still works for the current session (backend still returns `{accessToken, refreshToken}` in JSON — the extra `refreshToken` field is simply ignored by the new `login()` parsing, which only reads `accessToken`). A page reload will immediately log the user out, because `ensureFreshToken()` calls `POST /api/auth/refresh` with `credentials: "include"` and no body — the current backend expects a `{ refreshToken }` JSON body and has no cookie to read, so it 401s and `AuthProvider` resolves to `unauthenticated`.
- This is expected and matches the documented backend dependency in `docs/superpowers/specs/2026-07-18-jwt-cookie-auth-design.md` — full reload-persistence and logout-cookie-clearing only work once `delzy_backend` ships the `Set-Cookie` + body-shape + `/logout` changes described there.
- Do not deploy this frontend change to an environment ahead of the backend contract landing, or users will be logged out on every reload.

---

## Self-Review Notes

- **Spec coverage:** in-memory access token (Task 1) ✓, cookie-based refresh call (Task 1, `credentials: include`, no body) ✓, bootstrap gate (Task 5+8) ✓, `RequireAuth` reactive to status (Task 4) ✓, logout endpoint call (Task 7) ✓, `http.ts`/`client.ts` retry-once-on-401 preserved (Tasks 2-3) ✓, backend dependency documented and surfaced at manual-test time (Task 8 Step 6) ✓.
- **Placeholder scan:** none — every step has complete code.
- **Type consistency:** `AuthResponse`/`RefreshResponse` (`auth-api.ts`) both `{ accessToken: string }`, used consistently in Task 6's `login.tsx` destructure and Task 1's `ensureFreshToken`. `AuthStatus` union (`"loading" | "authenticated" | "unauthenticated"`) used identically in Task 4 (`RequireAuth`) and Task 5 (`AuthProvider`). `getAccessToken`/`ensureFreshToken`/`setUnauthenticated` signatures match between Task 1's definition and Tasks 2/3/7's usage.
