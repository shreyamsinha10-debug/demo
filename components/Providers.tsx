"use client";

import { AppHeader } from "@/components/AppHeader";
import { PersonaProvider } from "@/context/PersonaContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <PersonaProvider>
      <div className="flex min-h-0 flex-1 flex-col">
        <AppHeader />
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
    </PersonaProvider>
  );
}
