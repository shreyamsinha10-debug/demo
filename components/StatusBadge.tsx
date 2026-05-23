import type { JobStatus } from "@/lib/types";

const statusStyles: Record<JobStatus, string> = {
  Pending: "border-slate-200 bg-slate-100 text-slate-800",
  "Awaiting Manager Approval":
    "border-amber-200 bg-amber-50 text-amber-900",
  "Ready to Manufacture":
    "border-emerald-200 bg-emerald-50 text-emerald-900",
  "In Fabrication": "border-blue-200 bg-blue-50 text-blue-900",
  "On Hold": "border-orange-200 bg-orange-50 text-orange-900",
  Complete: "border-slate-300 bg-slate-200 text-slate-800",
  Cancelled: "border-red-200 bg-red-50 text-red-900",
};

export function StatusBadge({ status }: { status: JobStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-lg border px-3 py-1 text-sm font-semibold leading-none sm:text-base ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}
