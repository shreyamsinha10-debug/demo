"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePersona } from "@/context/PersonaContext";

const managerLinks = [
  { href: "/", label: "Command" },
  { href: "/jobs", label: "Jobs" },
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
      className="flex flex-wrap items-center gap-1 border-t border-slate-100 pt-2 sm:border-t-0 sm:pt-0"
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
            className={`rounded-lg px-3 py-2 text-base font-semibold transition-colors ${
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
