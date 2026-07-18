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
