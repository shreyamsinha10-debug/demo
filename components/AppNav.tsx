"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePersona } from "@/context/PersonaContext";

const managerLinks = [
  { href: "/", label: "Command" },
  { href: "/jobs", label: "Jobs" },
  { href: "/quotes", label: "Quotes" },
  { href: "/analytics", label: "Analytics" },
] as const;

const workerLinks = [
  { href: "/", label: "Command" },
  { href: "/jobs", label: "Jobs" },
] as const;

export function AppNav() {
  const pathname = usePathname();
  const { isManager } = usePersona();
  const links = isManager ? managerLinks : workerLinks;

  return (
    <nav
      className="-mx-1 flex min-w-0 flex-wrap items-center gap-1 overflow-x-auto border-t border-slate-100 pt-2 sm:mx-0 sm:border-t-0 sm:pt-0"
      aria-label="Main navigation"
    >
      {links.map(({ href, label }) => {
        const active =
          href === "/"
            ? pathname === "/"
            : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={`shrink-0 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors max-[380px]:px-1.5 sm:px-3 sm:py-2 sm:text-sm md:text-base ${
              active
                ? "bg-blue-50 text-blue-700"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
            aria-current={active ? "page" : undefined}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
