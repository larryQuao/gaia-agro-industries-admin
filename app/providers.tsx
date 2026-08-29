"use client";

import { AuthProvider } from "@/lib/auth";
import { Toaster } from "sonner";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            fontFamily: "var(--font-inter), system-ui, sans-serif",
          },
        }}
      />
    </AuthProvider>
  );
}
