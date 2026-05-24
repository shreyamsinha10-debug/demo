"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { JobsChart } from "@/components/JobsChart";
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
  const { jobs, loading, error, refreshJobs } = useJobs();
  const { isManager, isWorker, workerId, workerName } = usePersona();
  const displayJobs = isWorker ? getWorkerJobs(jobs, workerId) : jobs;

  return (
    <main
      className={`min-h-screen overflow-x-hidden bg-slate-50 ${isWorker ? "worker-ui" : ""}`}
    >
      <div
        className={`border-b border-slate-200 bg-white shadow-sm sm:px-8 ${
          isManager ? "px-4 py-4" : "px-4 py-8"
        }`}
      >
        <div className="mx-auto w-full min-w-0 max-w-7xl">
          <Link
            href="/"
            className={`btn-ghost ${isManager ? "mb-3" : "mb-6"}`}
          >
            <ArrowLeft className="h-5 w-5" aria-hidden />
            Home
          </Link>
          <h1
            className={`font-semibold tracking-tight text-slate-900 ${
              isWorker ? "text-3xl sm:text-4xl" : "text-2xl sm:text-3xl"
            }`}
          >
            {isWorker ? "My Assigned Work" : "Fabrication Jobs"}
          </h1>
          <p
            className={`mt-2 text-slate-600 ${isWorker ? "text-lg" : "text-base"}`}
          >
            {loading
              ? "Loading jobs from database…"
              : error
                ? error
                : isWorker
                  ? `${displayJobs.length} jobs assigned to ${workerName} on the factory floor`
                  : `FRP Engineering — ${displayJobs.length} fabrication programs (10 per page)`}
          </p>
          {error && (
            <button
              type="button"
              onClick={() => void refreshJobs()}
              className="btn-secondary mt-3"
            >
              Retry load
            </button>
          )}
        </div>
      </div>

      <div
        className={`mx-auto w-full min-w-0 max-w-7xl px-4 sm:px-8 ${
          isWorker ? "space-y-10 py-10" : "space-y-6 py-4"
        }`}
      >
        {isManager && (
          <section
            className="shrink-0"
            aria-label="FRP fabrication pipeline chart"
          >
            <JobsChart jobs={jobs} />
          </section>
        )}

        <section
          className="space-y-4"
          aria-label={isWorker ? "Assigned work list" : "Fabrication jobs list"}
        >
          {isWorker && (
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                Your jobs today
              </h2>
              <p className="mt-1 text-lg text-slate-600">
                Tap a job to view instructions and mark complete
              </p>
            </div>
          )}
          <JobsList jobs={displayJobs} />
        </section>
      </div>
    </main>
  );
}
