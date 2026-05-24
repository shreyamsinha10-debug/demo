"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { JobsFilterBar } from "@/components/JobsFilterBar";
import { JobsPagination } from "@/components/JobsPagination";
import { PriorityAlertsCell } from "@/components/PriorityAlertsCell";
import { ReadyToManufactureIndicator } from "@/components/ReadyToManufactureIndicator";
import { parseNaturalLanguageQuery } from "@/lib/aiMock";
import {
  formatCreatedDate,
  formatDate,
  formatEstimatedHours,
  hasSchedulingBlockAlert,
} from "@/lib/mockData";
import {
  JOBS_PAGE_SIZE,
  paginateJobs,
  sortJobs,
  totalPages,
  type JobSortOption,
} from "@/lib/jobListUtils";
import { usePersona } from "@/context/PersonaContext";
import type { Job, ResinType } from "@/lib/types";

interface JobsListProps {
  jobs: Job[];
}

function getJobRowClass(job: Job, striped: "white" | "slate"): string {
  if (hasSchedulingBlockAlert(job)) {
    return "border-l-4 border-l-amber-400 bg-amber-50";
  }
  return striped === "white" ? "bg-white" : "bg-slate-50";
}

export function JobsList({ jobs }: JobsListProps) {
  const { isManager, isWorker } = usePersona();
  const [searchQuery, setSearchQuery] = useState("");
  const [resinFilter, setResinFilter] = useState<ResinType | "All">("All");
  const [sortBy, setSortBy] = useState<JobSortOption>("created_desc");
  const [page, setPage] = useState(1);

  const filteredJobs = useMemo(() => {
    const parsed = parseNaturalLanguageQuery(searchQuery);
    const textQuery = parsed.searchText.toLowerCase();

    return jobs.filter((job) => {
      const matchesResin =
        resinFilter === "All" || job.resinType === resinFilter;
      const matchesStatus =
        !parsed.statusFilter || job.status === parsed.statusFilter;
      const matchesPriority =
        !parsed.priorityFilter || job.priority === parsed.priorityFilter;
      const matchesClientHint =
        !parsed.clientHint ||
        job.clientName.toLowerCase().includes(parsed.clientHint);
      const matchesSearch =
        !textQuery ||
        job.clientName.toLowerCase().includes(textQuery) ||
        job.projectName.toLowerCase().includes(textQuery) ||
        job.id.toLowerCase().includes(textQuery);
      return (
        matchesResin &&
        matchesStatus &&
        matchesPriority &&
        matchesClientHint &&
        matchesSearch
      );
    });
  }, [jobs, searchQuery, resinFilter]);

  const sortedJobs = useMemo(
    () => sortJobs(filteredJobs, sortBy),
    [filteredJobs, sortBy]
  );

  const pages = totalPages(sortedJobs.length, JOBS_PAGE_SIZE);
  const safePage = Math.min(page, pages);

  const pagedJobs = useMemo(
    () => paginateJobs(sortedJobs, safePage, JOBS_PAGE_SIZE),
    [sortedJobs, safePage]
  );

  useEffect(() => {
    setPage(1);
  }, [searchQuery, resinFilter, sortBy, jobs.length]);

  useEffect(() => {
    if (page > pages) setPage(pages);
  }, [page, pages]);

  return (
    <div className={`space-y-6 ${isWorker ? "worker-ui" : ""}`}>
      {isManager && (
        <JobsFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          resinFilter={resinFilter}
          onResinChange={setResinFilter}
          sortBy={sortBy}
          onSortChange={setSortBy}
          matchCount={sortedJobs.length}
          totalCount={jobs.length}
        />
      )}

      {isWorker && sortedJobs.length > 0 && (
        <label className="block sm:max-w-xs">
          <span className="mb-2 block text-base font-semibold text-slate-900">
            Sort by
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as JobSortOption)}
            className="w-full min-h-[52px] rounded-xl border border-slate-200 bg-white px-4 text-base font-medium text-slate-900"
          >
            <option value="created_desc">Created date (newest first)</option>
            <option value="created_asc">Created date (oldest first)</option>
            <option value="due_asc">Due date (soonest)</option>
            <option value="job_id_desc">Job ID (high → low)</option>
          </select>
        </label>
      )}

      {sortedJobs.length === 0 ? (
        <p className="app-card text-center text-base font-medium text-slate-600">
          {isWorker
            ? "No assigned jobs on the floor right now. Check back later."
            : "No jobs match your filters. Try clearing search or selecting another resin type."}
        </p>
      ) : (
        <>
          {!isWorker && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                Job register
              </h2>
              <p className="text-sm text-slate-500">
                Open a row to view the factory job card
              </p>
            </div>
          )}
          <JobsTable jobs={pagedJobs} workerMode={isWorker} />
          <JobsCards jobs={pagedJobs} workerMode={isWorker} />
          <JobsPagination
            page={safePage}
            totalPages={pages}
            pageSize={JOBS_PAGE_SIZE}
            totalItems={sortedJobs.length}
            onPageChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      )}
    </div>
  );
}

const TH =
  "whitespace-nowrap px-4 py-3.5 text-xs font-semibold text-slate-600 align-middle";
const TD = "px-4 py-4 align-middle text-base text-slate-700";

function JobsTable({
  jobs,
  workerMode = false,
}: {
  jobs: Job[];
  workerMode?: boolean;
}) {
  return (
    <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
      <table
        className={`w-full table-fixed border-collapse ${workerMode ? "min-w-[32rem]" : "min-w-[72rem]"}`}
      >
        {workerMode ? (
          <colgroup>
            <col className="w-[50%]" />
            <col className="w-[28%]" />
            <col className="w-[22%]" />
          </colgroup>
        ) : (
          <colgroup>
            <col className="w-[26%]" />
            <col className="w-[11%]" />
            <col className="w-[13%]" />
            <col className="w-[10%]" />
            <col className="w-[12%]" />
            <col className="w-[16%]" />
            <col className="w-[12%]" />
          </colgroup>
        )}
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/90">
            <th className={`${TH} text-left`}>Job Id / Name</th>
            <th className={`${TH} text-left`}>Date Received</th>
            {!workerMode && (
              <th className={`${TH} text-left`}>Date Created</th>
            )}
            {!workerMode && (
              <th className={`${TH} text-center`}>Est. Hours</th>
            )}
            {!workerMode && (
              <th className={`${TH} text-center`}>Ready To Mfg</th>
            )}
            {!workerMode && (
              <th className={`${TH} text-left`}>Priority / Alerts</th>
            )}
            <th className={`${TH} text-right`}>Action</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job, index) => (
            <tr
              key={job.id}
              className={`border-b border-slate-100 transition-colors duration-150 ease-in-out hover:bg-blue-50/40 ${getJobRowClass(job, index % 2 === 0 ? "white" : "slate")}`}
            >
              <td className={`${TD} text-left`}>
                <p className="text-sm font-medium text-slate-500">{job.id}</p>
                <p
                  className={`mt-1 font-semibold leading-snug text-slate-900 ${workerMode ? "text-lg" : "text-base"}`}
                >
                  {job.projectName}
                </p>
                <p className="mt-0.5 text-sm text-slate-500">{job.clientName}</p>
                {workerMode && (job.priority !== "Normal" || job.alert) && (
                  <div className="mt-3">
                    <PriorityAlertsCell job={job} />
                  </div>
                )}
              </td>
              <td className={`${TD} text-left tabular-nums`}>
                {formatDate(job.date)}
              </td>
              {!workerMode && (
                <td className={`${TD} text-left tabular-nums`}>
                  {formatCreatedDate(job.createdAt)}
                </td>
              )}
              {!workerMode && (
                <td className={`${TD} text-center font-medium text-slate-900`}>
                  {job.estimatedHours == null ? (
                    <span className="text-amber-700">Not set</span>
                  ) : (
                    formatEstimatedHours(job.estimatedHours)
                  )}
                </td>
              )}
              {!workerMode && (
                <td className={`${TD} text-center`}>
                  <div className="flex justify-center">
                    <ReadyToManufactureIndicator job={job} />
                  </div>
                </td>
              )}
              {!workerMode && (
                <td className={`${TD} text-left`}>
                  <PriorityAlertsCell job={job} />
                </td>
              )}
              <td className={`${TD} text-right`}>
                <div className="flex justify-end">
                  <ViewDetailsLink jobId={job.id} workerMode={workerMode} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function JobsCards({
  jobs,
  workerMode = false,
}: {
  jobs: Job[];
  workerMode?: boolean;
}) {
  return (
    <div
      className={`flex flex-col md:hidden ${workerMode ? "gap-6" : "gap-5"}`}
    >
      {jobs.map((job) => (
        <article
          key={job.id}
          className={`app-card-interactive ${workerMode ? "p-8" : "p-6"} ${
            hasSchedulingBlockAlert(job)
              ? "border-amber-300 bg-amber-50"
              : ""
          }`}
        >
          <p className="text-base font-medium text-slate-500">{job.id}</p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
            {job.clientName}
          </p>
          <p className="mt-2 text-base text-slate-600">{job.projectName}</p>
          {(job.priority !== "Normal" || job.alert) && (
            <div className="mt-4">
              <PriorityAlertsCell job={job} />
            </div>
          )}
          <dl
            className={`mt-5 gap-4 border-t border-slate-200 pt-5 ${workerMode ? "space-y-3" : "grid grid-cols-2"}`}
          >
            <div>
              <dt className="text-base font-medium text-slate-600">
                Date Received
              </dt>
              <dd className="mt-1 text-base font-semibold text-slate-900">
                {formatDate(job.date)}
              </dd>
            </div>
            {!workerMode && (
              <div>
                <dt className="text-base font-medium text-slate-600">
                  Date Created
                </dt>
                <dd className="mt-1 text-base font-semibold text-slate-900">
                  {formatCreatedDate(job.createdAt)}
                </dd>
              </div>
            )}
            {!workerMode && (
              <div>
                <dt className="text-base font-medium text-slate-600">
                  Est. Hours
                </dt>
                <dd className="mt-1 text-base font-semibold text-slate-900">
                  {job.estimatedHours == null ? (
                    <span className="text-amber-700">Not set</span>
                  ) : (
                    formatEstimatedHours(job.estimatedHours)
                  )}
                </dd>
              </div>
            )}
          </dl>
          {!workerMode && (
            <div className="mt-4 border-t border-slate-200 pt-4">
              <p className="mb-2 text-base font-medium text-slate-600">
                Ready to Manufacture
              </p>
              <ReadyToManufactureIndicator job={job} />
            </div>
          )}
          <div className={workerMode ? "mt-8" : "mt-6"}>
            <ViewDetailsLink jobId={job.id} fullWidth workerMode={workerMode} />
          </div>
        </article>
      ))}
    </div>
  );
}

function ViewDetailsLink({
  jobId,
  fullWidth = false,
  workerMode = false,
}: {
  jobId: string;
  fullWidth?: boolean;
  workerMode?: boolean;
}) {
  return (
    <Link
      href={`/jobs/${encodeURIComponent(jobId)}`}
      className={`inline-flex items-center justify-center gap-3 rounded-xl border font-semibold transition-all duration-150 ease-in-out ${
        workerMode
          ? "min-h-[72px] w-full bg-blue-600 px-8 py-5 text-xl text-white shadow-sm hover:bg-blue-700"
          : `min-h-[52px] border border-slate-200 bg-white px-6 py-3 text-base text-slate-900 shadow-sm hover:border-blue-300 hover:bg-blue-50 ${fullWidth ? "w-full" : ""}`
      }`}
    >
      Open Job
      <ArrowRight className={workerMode ? "h-7 w-7" : "h-5 w-5"} aria-hidden />
    </Link>
  );
}
