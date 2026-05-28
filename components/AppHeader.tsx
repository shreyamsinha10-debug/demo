"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { CloudSyncStatus } from "@/components/CloudSyncStatus";
import { PersonaSwitcher } from "@/components/PersonaSwitcher";

function getPageTitle(pathname: string): string {
  if (pathname.startsWith("/jobs/")) return "Job Card";
  if (pathname.startsWith("/jobs")) return "Jobs";
  if (pathname.startsWith("/quotes/")) return "Quote Detail";
  if (pathname.startsWith("/quotes")) return "Quotes";
  if (pathname.startsWith("/analytics")) return "Analytics";
  return "Fabrication Control Center";
}

export function AppHeader({
  onOpenSidebar,
}: {
  onOpenSidebar?: () => void;
}) {
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname);
  const isJobsPage = pathname === "/jobs";

  return (
    <header className="sticky top-0 z-40 shrink-0 border-b border-slate-200 bg-white/95 px-4 py-2 shadow-sm backdrop-blur-sm print:hidden sm:px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-4 w-4" aria-hidden />
        </button>

        <div className="min-w-0 flex-1">
          <Link href="/" className="block min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900 sm:text-base">
              {pageTitle}
            </p>
            <p className="hidden text-xs text-slate-500 sm:block">FRP Engineering</p>
          </Link>
        </div>

        <div className={`hidden min-w-0 flex-1 lg:flex ${isJobsPage ? "opacity-0 pointer-events-none" : ""}`}>
          <div className="w-full max-w-sm rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500">
            Search jobs, customers...
          </div>
        </div>

        <div
          className={`flex min-w-0 shrink-0 items-center justify-end gap-1.5 sm:gap-2 ${
            isJobsPage ? "lg:hidden" : ""
          }`}
        >
          <CloudSyncStatus />
          <PersonaSwitcher />
        </div>
      </div>
    </header>
  );
}
