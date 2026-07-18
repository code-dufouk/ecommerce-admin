# Design: HttpOnly-Cookie Refresh Token + In-Memory Access Token

**Date**: 2026-07-18
**Scope**: `delzy_admin` (frontend) only. `delzy_backend` contract changes are documented as a dependency, not implemented here.

## Problem

Current auth (`src/lib/auth.ts`, `src/lib/http.ts`, `src/lib/client.ts`) stores both
access and refresh tokens in `localStorage`. Any XSS on the admin CMS can read
both tokens directly via JS — full session takeover, and the refresh token
(7-day expiry per `delzy_backend`'s `2026-07-06-spring-security-auth-design.md`)
gives a long-lived foothold.

## Goal

- Refresh token moves to an `HttpOnly; Secure; SameSite=Strict` cookie — never
  readable from JS.
- Access token lives in JS memory only — gone on tab close/reload, never
  touches `localStorage`/`sessionStorage`.
- App bootstraps auth state on load by calling `/api/auth/refresh` (cookie
  attached automatically); success silently logs the user back in, failure
  routes to `/login`.

## Non-goals

- Any change to `delzy_backend` (tracked separately — see "Backend dependency" below).
- Cross-tab session sync (each tab bootstraps independently).
- Refresh token rotation/revocation (backend's existing stateless-refresh design, unchanged).

## Architecture

```
┌─────────────┐   POST /login (credentials:include)   ┌──────────┐
│  login page │ ─────────────────────────────────────► │ backend  │
└─────────────┘ ◄───────────────────────────────────── └──────────┘
                  {accessToken} + Set-Cookie refreshToken (HttpOnly)

App mount → AuthProvider.bootstrap() → POST /refresh (cookie auto-attached)
  → success: store accessToken in memory, status=authenticated
  → fail:    status=unauthenticated → RequireAuth redirects to /login

API calls (client.ts / http.ts) → Authorization: Bearer <mem token>
  401 → ensureFreshToken() (dedup) → retry once → still 401 → status=unauthenticated
```

Core shift: `auth.ts` becomes a plain module-level store (token + status:
`loading|authenticated|unauthenticated`), not React Context directly — it
must stay readable from `client.ts`/`http.ts`'s fetch interceptors, which
live outside the component tree. React components subscribe to it via
`useSyncExternalStore`, giving the same reactive behavior Context would,
just sourced from a singleton instead of a Provider value.

## Components

**`src/lib/auth.ts`** (rewritten, same path — import sites unchanged)
- Module state: `accessToken: string | null`, `status: 'loading'|'authenticated'|'unauthenticated'`
- `getAccessToken()`, `getStatus()`, `subscribe(fn)` — for `useSyncExternalStore`
- `setAuthenticated(token)`, `setUnauthenticated()` — mutate + notify subscribers
- `ensureFreshToken()` — same dedup-in-flight-promise pattern as today, calls the cookie-based refresh, updates store on settle
- `useAuthStatus()` hook — thin `useSyncExternalStore(subscribe, getStatus)` wrapper
- Drops: `getRefreshToken`, `setTokens`, `clearTokens`, `isAuthenticated`, all `localStorage` use

**`src/components/auth-provider.tsx`** (new)
- Calls `ensureFreshToken()` once on mount (module-level guard so StrictMode's double-invoke doesn't double-fire; the in-flight dedup in `ensureFreshToken` also covers this)
- Renders a full-page loading state while `status === 'loading'`, else `children`
- Wraps `<Router />` in `App.tsx`, inside `QueryClientProvider`

**`src/lib/auth-api.ts`**
- `login()` → `fetch(..., { credentials: 'include' })`; response body shrinks to `{ accessToken }` (refresh token now arrives via `Set-Cookie`, never JSON)
- `refreshAccessToken()` → no `refreshToken` param, no body, `credentials: 'include'` — cookie rides along automatically
- `logout()` (new) → `POST /api/auth/logout`, `credentials: 'include'`, best-effort (fire it, don't block UI on its result)

**`src/lib/http.ts` / `src/lib/client.ts`**
- Same attach-Bearer-then-retry-once-on-401 shape, swap localStorage getters for the new store; `getRefreshToken()` presence-check dropped (cookie presence isn't inspectable from JS — just always attempt `ensureFreshToken()` on 401)
- On failed refresh: `setUnauthenticated()` + `window.location.assign("/login")` (unchanged behavior, now driven by store instead of clearing localStorage)

**`src/components/require-auth.tsx`**
- `useAuthStatus() === 'authenticated'` replaces `isAuthenticated()`. `AuthProvider` gates rendering until bootstrap resolves, so `'loading'` is never observed here.

**`src/pages/login.tsx`**
- On success: `setAuthenticated(tokens.accessToken)` replaces `setTokens(tokens)`

**`src/components/layout.tsx`**
- Logout action: `await logout()` (auth-api) then `setUnauthenticated()` then `window.location.assign("/login")`

## Error handling & edge cases

- **Bootstrap fails** (no cookie / expired / network error): `status='unauthenticated'`, `AuthProvider` renders children, `RequireAuth` redirects to `/login?next=...` — same UX as today's not-logged-in path.
- **Mid-session 401**: unchanged retry-once shape in `http.ts`/`client.ts`, backed by the new store.
- **Refresh fails during retry**: `setUnauthenticated()` + hard redirect (`window.location.assign`) — page reload is fine since the token is memory-only anyway, nothing to leak across the reload.
- **Multi-tab**: each tab holds its own in-memory token + independent bootstrap on load. Accepted tradeoff of memory-only storage — no cross-tab sync; the shared cookie lets each tab independently re-auth, so this is self-healing.
- **Concurrent 401s**: existing `ensureFreshToken` dedup still collapses these into one refresh call.

## Backend dependency (out of scope here, tracked for `delzy_backend`)

- `POST /api/auth/login` response body → `{ accessToken }` only; adds `Set-Cookie: refreshToken=...; HttpOnly; Secure; SameSite=Strict; Path=/api/auth`
- `POST /api/auth/refresh` reads refresh token from cookie, not body; same response shape as today (`{ accessToken }`)
- `POST /api/auth/logout` (new endpoint) clears the cookie server-side
- `Path` note: browsers scope cookie `Path` by prefix match, not an exact allow-list — `Path=/api/auth` also attaches the cookie to `/login`/`/register` requests, not just `/refresh`+`/logout`. No `Path` mechanism scopes to exactly those two sibling routes; `/api/auth` prefix is the tightest practical scoping.
- CORS must allow credentials (`Access-Control-Allow-Credentials: true` + explicit origin, not `*`) for the cookie to be set/sent cross-origin if admin and API are on different hosts.

## Testing

- `npm run typecheck` + `npm run build` (existing project gates)
- Manual, once backend contract lands: login sets cookie (DevTools → Application → Cookies, confirm `HttpOnly`, confirm `document.cookie` can't read it), reload preserves session via silent refresh, logout clears cookie + redirects, expired access token mid-session triggers one silent retry not a logout
- Can't be fully exercised end-to-end until `delzy_backend` ships the contract above — frontend changes typecheck/build now, but live login/refresh/logout flows need the backend cookie support to test against.
