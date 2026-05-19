"use client";

import { AppHeader } from "@/components/AppHeader";
import { JobsProvider } from "@/context/JobsContext";
import { PersonaProvider } from "@/context/PersonaContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <JobsProvider>
    <PersonaProvider>
      <div className="flex min-h-0 flex-1 flex-col max-lg:min-h-auto">
        <AppHeader />
        <div className="flex min-h-0 flex-1 flex-col max-lg:min-h-auto">{children}</div>
      </div>
    </PersonaProvider>
    </JobsProvider>
  );
}
