"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

interface EnterpriseDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  ariaLabelledBy?: string;
}

export function EnterpriseDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  ariaLabelledBy = "drawer-title",
}: EnterpriseDrawerProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100]">
      <button
        type="button"
        className="absolute inset-0 bg-white/50 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close drawer"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={ariaLabelledBy}
        className="absolute top-0 right-0 z-10 flex h-full w-full flex-col border-l border-slate-200 bg-white shadow-xl md:w-[40%] md:max-w-[560px]"
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:px-6">
          <div className="min-w-0 pr-2">
            <h2
              id={ariaLabelledBy}
              className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-base text-slate-600">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition-all duration-150 ease-in-out hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-slate-50">
          {children}
        </div>
      </aside>
    </div>
  );
}
