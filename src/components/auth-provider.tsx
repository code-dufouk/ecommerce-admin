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
