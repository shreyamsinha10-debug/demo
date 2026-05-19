"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { JobsChart } from "@/components/JobsChart";
import { JobsList } from "@/components/JobsList";
import { usePersona } from "@/context/PersonaContext";
import { jobs } from "@/lib/mockData";
import type { Job } from "@/lib/types";

function getWorkerJobs(allJobs: Job[]): Job[] {
  return allJobs.filter(
    (job) =>
      job.status === "Ready to Manufacture" ||
      job.status === "In Fabrication"
  );
}

export function JobsPageContent() {
  const { isManager, isWorker } = usePersona();
  const displayJobs = isWorker ? getWorkerJobs(jobs) : jobs;

  return (
    <main
      className={`min-h-screen bg-slate-50 ${isWorker ? "worker-ui" : ""}`}
    >
      <div className="border-b border-slate-200 bg-white px-4 py-8 shadow-sm sm:px-8">
        <div className="mx-auto max-w-7xl">
          <Link href="/" className="btn-ghost mb-6">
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
            {isWorker
              ? `${displayJobs.length} jobs ready for the factory floor`
              : `FRP Engineering — ${displayJobs.length} active aerospace-grade composite programs`}
          </p>
        </div>
      </div>

      <div
        className={`mx-auto max-w-7xl space-y-10 px-4 sm:px-8 ${
          isWorker ? "py-10" : "py-8"
        }`}
      >
        {isManager && (
          <section aria-label="FRP fabrication pipeline chart">
            <JobsChart jobs={jobs} />
          </section>
        )}

        <section
          aria-label={isWorker ? "Assigned work list" : "Fabrication jobs list"}
        >
          <div className="mb-6">
            <h2
              className={`font-semibold tracking-tight text-slate-900 ${
                isWorker ? "text-2xl" : "text-xl"
              }`}
            >
              {isWorker ? "Your jobs today" : "All Fabrication Jobs"}
            </h2>
            <p
              className={`mt-1 text-slate-600 ${isWorker ? "text-lg" : "text-base"}`}
            >
              {isWorker
                ? "Tap a job to view instructions and mark complete"
                : "Select a job to open the factory traveler card"}
            </p>
          </div>
          <JobsList jobs={displayJobs} />
        </section>
      </div>
    </main>
  );
}
