"use client";

import Link from "next/link";
import { CalendarDays, Sparkles } from "lucide-react";
import { useJobs } from "@/context/JobsContext";
import { floorHealthSummary, floorWorkers } from "@/lib/laborMock";
import type { Job } from "@/lib/types";

interface FactoryCommandPanelProps {
  onOpenWhiteboard: () => void;
  onOpenRebalance: () => void;
}

function getTopPriorityJobs(allJobs: Job[]): Job[] {
  return [...allJobs]
    .filter(
      (j) =>
        j.priority === "RUSH" ||
        j.status === "In Fabrication" ||
        j.alert != null
    )
    .sort((a, b) => {
      if (a.priority === "RUSH" && b.priority !== "RUSH") return -1;
      if (b.priority === "RUSH" && a.priority !== "RUSH") return 1;
      if (a.status === "In Fabrication" && b.status !== "In Fabrication")
        return -1;
      if (b.status === "In Fabrication" && a.status !== "In Fabrication")
        return 1;
      return 0;
    })
    .slice(0, 2);
}

export function FactoryCommandPanel({
  onOpenWhiteboard,
  onOpenRebalance,
}: FactoryCommandPanelProps) {
  const { jobs } = useJobs();
  const priorityJobs = getTopPriorityJobs(jobs);
  const onFloor = floorWorkers.filter((w) => !w.absent).length;
  const overtime = floorWorkers.find((w) => w.hoursUsed > w.hoursCapacity);

  return (
    <section
      className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm max-lg:min-h-[min(22rem,50vh)] lg:grid lg:h-full lg:min-h-0 lg:grid-rows-[auto_minmax(0,1fr)_auto]"
      aria-label="Factory command"
    >
      <header className="shrink-0 border-b border-slate-100 px-3 pb-2 pt-3 lg:px-4 lg:pt-4">
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
          Factory Command
        </h2>
        <p className="text-base text-slate-600">
          Alerts &amp; next actions for today&apos;s shift
        </p>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-2 max-lg:max-h-72 lg:px-4">
        <div className="space-y-2">
          <div className="rounded-lg bg-red-50 px-3 py-2 text-base font-medium leading-snug text-red-700">
            ⚠️ Mike T. absent — use AI Rebalance to reassign his queue.
          </div>

          <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-base leading-snug text-slate-700">
            <span className="font-semibold text-slate-900">{onFloor} on floor</span>
            {" · "}
            <span className="font-semibold text-red-700">1 absent</span>
            {" · "}
            <span className="font-semibold text-slate-900">
              {floorHealthSummary.capacityUtilization}% capacity
            </span>
          </p>

          {overtime && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-base leading-snug text-amber-900">
              <span className="font-semibold">{overtime.name}</span> at{" "}
              {overtime.hoursUsed}/{overtime.hoursCapacity}h (OT risk). Bay done
              ~<span className="font-semibold">4:30 PM</span>.
            </p>
          )}

          <div>
            <p className="mb-1.5 text-base font-semibold text-slate-900">
              Needs attention now
            </p>
            <ul className="space-y-1.5">
              {priorityJobs.map((job) => (
                <li key={job.id}>
                  <Link
                    href={`/jobs/${job.id}`}
                    className="block rounded-lg border border-slate-200 px-3 py-2 transition-colors hover:border-blue-300 hover:bg-blue-50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        {job.id}
                      </span>
                      {job.priority === "RUSH" && (
                        <span className="shrink-0 rounded-md bg-red-100 px-1.5 py-0.5 text-base font-semibold text-red-700">
                          RUSH
                        </span>
                      )}
                    </div>
                    <p className="truncate text-base text-slate-600">
                      {job.clientName} — {job.status}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={onOpenWhiteboard}
              className="mt-1.5 text-base font-medium text-blue-600 hover:text-blue-800"
            >
              View full schedule in whiteboard →
            </button>
          </div>
        </div>
      </div>

      <footer className="shrink-0 border-t border-slate-200 bg-white px-3 py-2.5 shadow-[0_-4px_12px_rgba(0,0,0,0.04)] lg:px-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            onClick={onOpenWhiteboard}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-base font-medium text-slate-800 transition-colors hover:bg-slate-200 sm:flex-none sm:min-w-0"
          >
            <CalendarDays className="h-4 w-4 shrink-0" aria-hidden />
            <span className="truncate">Scheduling Whiteboard</span>
          </button>
          <button
            type="button"
            onClick={onOpenRebalance}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border border-purple-200 bg-purple-50 px-3 py-2 text-base font-medium text-purple-700 transition-colors hover:bg-purple-100 sm:flex-none sm:min-w-0"
          >
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden />
            <span className="truncate">✨ AI Rebalance Floor</span>
          </button>
        </div>
      </footer>
    </section>
  );
}
