"use client";

import Link from "next/link";
import { AppNav } from "@/components/AppNav";
import { CloudSyncStatus } from "@/components/CloudSyncStatus";
import { PersonaSwitcher } from "@/components/PersonaSwitcher";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 shrink-0 overflow-x-hidden border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-sm print:hidden">
      <div className="mx-auto w-full min-w-0 max-w-7xl px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-col gap-2.5">
          <div className="flex min-w-0 flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/" className="group shrink-0">
              <p className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
                FRP Engineering
              </p>
              <p className="text-base text-slate-600 transition-colors group-hover:text-slate-700 sm:leading-tight lg:hidden">
                Fabrication OS
              </p>
            </Link>
            <div className="flex w-full min-w-0 max-w-full flex-wrap items-center gap-2 sm:ml-auto sm:w-auto sm:justify-end">
              <CloudSyncStatus />
              <PersonaSwitcher />
            </div>
          </div>
          <AppNav />
        </div>
      </div>
    </header>
  );
}
