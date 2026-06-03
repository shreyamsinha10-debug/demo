"use client";

import { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { FrpLogo } from "@/components/FrpLogo";
import { AppNav } from "@/components/AppNav";
import { JobsProvider } from "@/context/JobsContext";
import { PersonaProvider } from "@/context/PersonaContext";

export function Providers({ children }: { children: React.ReactNode }) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <JobsProvider>
      <PersonaProvider>
        <div className="flex min-h-dvh min-w-0 overflow-x-hidden bg-slate-50 print:min-h-0 print:overflow-visible">
          <aside className="hidden w-56 shrink-0 border-r border-slate-200 bg-white print:hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:flex-col">
            <div className="border-b border-slate-100 px-4 py-4">
              <Link href="/" className="flex items-center gap-2.5">
                <FrpLogo className="h-10 w-10" />
                <div>
                  <p className="text-sm font-semibold tracking-tight text-slate-900">
                    FRP Engineering
                  </p>
                  <p className="text-xs text-slate-500">Fabrication OS</p>
                </div>
              </Link>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-3">
              <AppNav />
            </div>
          </aside>

          {mobileSidebarOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <button
                type="button"
                className="absolute inset-0 bg-slate-900/30"
                onClick={() => setMobileSidebarOpen(false)}
                aria-label="Close navigation overlay"
              />
              <div className="relative h-full w-[min(100%,18rem)] max-w-[85vw] border-r border-slate-200 bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
                  <Link
                    href="/"
                    className="flex items-center gap-2.5"
                    onClick={() => setMobileSidebarOpen(false)}
                  >
                    <FrpLogo className="h-10 w-10" />
                    <div>
                      <p className="text-sm font-semibold tracking-tight text-slate-900">
                        FRP Engineering
                      </p>
                      <p className="text-xs text-slate-500">Fabrication OS</p>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setMobileSidebarOpen(false)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600"
                    aria-label="Close navigation"
                  >
                    <X className="h-4 w-4" aria-hidden />
                  </button>
                </div>
                <div className="px-3 py-3" onClick={() => setMobileSidebarOpen(false)}>
                  <AppNav />
                </div>
              </div>
            </div>
          )}

          <div className="flex min-h-dvh min-w-0 flex-1 flex-col print:min-h-0 print:overflow-visible lg:ml-56">
            <AppHeader onOpenSidebar={() => setMobileSidebarOpen(true)} />
            <div className="flex min-h-0 min-w-0 flex-1 flex-col">{children}</div>
          </div>
        </div>
      </PersonaProvider>
    </JobsProvider>
  );
}
