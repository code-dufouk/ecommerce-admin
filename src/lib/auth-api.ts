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
