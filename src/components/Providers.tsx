"use client";

import React from "react";
import { NexusProvider } from "@/context/NexusContext";
import { AppShell } from "@/components/AppShell";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NexusProvider>
      <AppShell>{children}</AppShell>
    </NexusProvider>
  );
}
