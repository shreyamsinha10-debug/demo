"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, House, ListChecks, PackageSearch } from "lucide-react";
import { usePersona } from "@/context/PersonaContext";

const managerLinks = [
  { href: "/", label: "Dashboard", icon: House },
  { href: "/jobs", label: "Jobs", icon: ListChecks },
  { href: "/quotes", label: "Quotes", icon: PackageSearch },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
] as const;

const workerLinks = [
  { href: "/", label: "Dashboard", icon: House },
  { href: "/jobs", label: "Jobs", icon: ListChecks },
] as const;

export function AppNav({ compact = false }: { compact?: boolean }) {
  const pathname = usePathname();
  const { isManager } = usePersona();
  const links = isManager ? managerLinks : workerLinks;

  return (
    <nav
      className={`flex min-w-0 flex-col gap-1 ${compact ? "" : "py-2"}`}
      aria-label="Main navigation"
    >
      {links.map(({ href, label, icon: Icon }) => {
        const active =
          href === "/"
            ? pathname === "/"
            : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors ${
              active
                ? "bg-orange-50 text-orange-700"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
            aria-current={active ? "page" : undefined}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
