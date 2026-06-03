"use client";

import Link from "next/link";
import { FrpLogo } from "@/components/FrpLogo";
import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";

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
    <header className="sticky top-0 z-40 shrink-0 border-b border-[#E5E7EB] bg-white/95 px-4 py-2.5 shadow-sm backdrop-blur-md print:hidden sm:px-5">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-slate-600 transition-colors hover:border-orange-200 hover:bg-orange-50 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-4 w-4" aria-hidden />
        </button>

        <Link
          href="/"
          className="group flex min-w-0 items-center gap-3 rounded-xl border border-transparent px-2 py-1.5 transition-all hover:border-orange-200/70 hover:bg-orange-50/50"
        >
          <FrpLogo className="h-9 w-9 rounded-lg" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#111827] sm:text-base">
              {pageTitle}
            </p>
            <p className="hidden text-xs text-slate-500 sm:block">FRP Engineering</p>
          </div>
        </Link>

        <div className={`hidden min-w-0 flex-1 lg:flex ${isJobsPage ? "opacity-0 pointer-events-none" : ""}`}>
          <div className="w-full max-w-sm rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-1.5 text-xs text-slate-500">
            Search jobs, customers...
          </div>
        </div>

      </div>
    </header>
  );
}
