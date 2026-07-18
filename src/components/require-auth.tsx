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
