"use client";

import { useMemo } from "react";
import { JobsList } from "@/components/JobsList";
import { useJobs } from "@/context/JobsContext";
import { usePersona } from "@/context/PersonaContext";
import type { Job } from "@/lib/types";

function getWorkerJobs(allJobs: Job[], workerId: string): Job[] {
  return allJobs.filter(
    (job) =>
      job.assignedWorkerId === workerId &&
      (job.status === "Ready to Manufacture" ||
        job.status === "In Fabrication")
  );
}

export function JobsPageContent() {
  const { jobs } = useJobs();
  const { isManager, isWorker, workerId } = usePersona();
  const displayJobs = isWorker ? getWorkerJobs(jobs, workerId) : jobs;
  const showAdvancedERP = false;

  const stageSummary = useMemo(() => {
    const counts = {
      pending: jobs.filter((j) => j.status === "Pending").length,
      awaiting: jobs.filter((j) => j.status === "Awaiting Manager Approval").length,
      ready: jobs.filter((j) => j.status === "Ready to Manufacture").length,
      bay: jobs.filter((j) => j.status === "In Fabrication").length,
    };
    const rush = jobs.filter((j) => j.priority === "RUSH").length;
    const delivered = jobs.filter((j) => j.status === "Complete").length;
    const deliveredPct = jobs.length > 0 ? Math.round((delivered / jobs.length) * 100) : 0;
    const active = jobs.filter((j) => j.status !== "Complete").length;
    const manufacturing = counts.ready + counts.bay;
    const overdue = jobs.filter((j) => {
      if (j.status === "Complete") return false;
      const due = new Date(j.date);
      return !Number.isNaN(due.getTime()) && due.getTime() < Date.now();
    }).length;
    return { ...counts, rush, deliveredPct, delivered, active, manufacturing, overdue };
  }, [jobs]);
  const stageTotal = stageSummary.delivered + stageSummary.manufacturing + stageSummary.pending;
  const stageCardSegments = [
    { label: "DELIVERED", value: stageSummary.delivered, color: "#2563EB" },
    { label: "MANUFACTURING", value: stageSummary.manufacturing, color: "#60A5FA" },
    { label: "NOT STARTED", value: stageSummary.pending, color: "#93C5FD" },
  ];
  const stageCardRadius = 28;
  const stageCardCircumference = 2 * Math.PI * stageCardRadius;
  let stageOffset = 0;
  const stageCardArcs = stageCardSegments.map((segment) => {
    const fraction = stageTotal === 0 ? 0 : segment.value / stageTotal;
    const length = fraction * stageCardCircumference;
    const arc = {
      ...segment,
      dasharray: `${Math.max(length, 0)} ${Math.max(stageCardCircumference - length, 0)}`,
      dashoffset: -stageOffset,
      pct: stageTotal === 0 ? 0 : Math.round((segment.value / stageTotal) * 100),
    };
    stageOffset += length;
    return arc;
  });

  return (
    <main
      className={`min-h-screen overflow-x-hidden bg-slate-50 ${isWorker ? "worker-ui" : ""}`}
    >
      <div className="hidden" />

      <div className="mx-auto w-full min-w-0 max-w-7xl px-3 py-3 sm:px-6 sm:py-4 lg:px-8">
        <section className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-start xl:grid-cols-[minmax(0,1fr)_16.25rem]">
          <div className="min-w-0">
            <JobsList jobs={displayJobs} />
          </div>
          <aside className="min-w-0 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm lg:sticky lg:top-[4.5rem]">
            <h3 className="text-sm font-semibold text-[#0F172A]">By Stage</h3>
            <p className="mt-0.5 text-xs text-slate-500">All jobs distribution</p>
            <div className="mt-3 flex justify-center">
              <div className="relative h-[96px] w-[96px]">
                <svg viewBox="0 0 96 96" className="-rotate-90">
                  <circle cx="48" cy="48" r={stageCardRadius} fill="none" strokeWidth="12" className="stroke-slate-200" />
                  {stageCardArcs.map((arc) => (
                    <circle
                      key={arc.label}
                      cx="48"
                      cy="48"
                      r={stageCardRadius}
                      fill="none"
                      strokeWidth="12"
                      strokeLinecap="round"
                      stroke={arc.color}
                      strokeDasharray={arc.dasharray}
                      strokeDashoffset={arc.dashoffset}
                    />
                  ))}
                </svg>
              </div>
            </div>
            <div className="mt-3 space-y-1.5">
              {stageCardArcs.map((arc) => (
                <div key={arc.label} className="flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: arc.color }} />
                    {arc.label}
                  </span>
                  <span className="font-semibold text-slate-700">{arc.pct}%</span>
                </div>
              ))}
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}
