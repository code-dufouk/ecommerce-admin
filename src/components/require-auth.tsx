import React from "react";
import { Redirect, useLocation } from "wouter";
import { isAuthenticated } from "@/lib/auth";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  if (!isAuthenticated()) {
    return <Redirect to={`/login?next=${encodeURIComponent(location)}`} />;
  }

  return <>{children}</>;
}
