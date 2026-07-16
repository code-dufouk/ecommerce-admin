import createClient from "openapi-fetch";
import type { paths } from "@/lib/api-schema";

// Typed fetch client. Paths in api-schema.d.ts are absolute (/api/...),
// so baseUrl is the server root only — no path suffix.
export const client = createClient<paths>({
  baseUrl: import.meta.env.VITE_API_BASE_URL,
});
