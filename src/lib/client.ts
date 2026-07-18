import createClient from "openapi-fetch";
import type { paths } from "@/lib/api-schema";
import { getAccessToken, getRefreshToken, ensureFreshToken, clearTokens } from "@/lib/auth";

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

    if (response.status !== 401 || !original || !getRefreshToken()) return response;

    const newToken = await ensureFreshToken();
    if (!newToken) {
      clearTokens();
      window.location.assign("/login");
      return response;
    }

    const retryReq = original.clone();
    retryReq.headers.set("Authorization", `Bearer ${newToken}`);
    return fetch(retryReq);
  },
});
