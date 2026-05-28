"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronDown, Download, MoreHorizontal, Plus } from "lucide-react";
import { CreateNewJobDrawer } from "@/components/CreateNewJobDrawer";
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
import type { Job, JobStatus, ResinType } from "@/lib/types";

interface JobsListProps {
  jobs: Job[];
}

function getJobRowClass(job: Job, striped: "white" | "slate"): string {
  if (hasSchedulingBlockAlert(job)) {
    return "border-l-4 border-l-blue-400 bg-[#EFF6FF]";
  }
  return striped === "white" ? "bg-white" : "bg-slate-50";
}

function getStageBadgeClass(status: Job["status"]): string {
  if (status === "Complete") {
    return "border-[#86EFAC] bg-[#DCFCE7] text-[#166534]";
  }
  if (status === "In Fabrication") {
    return "border-[#93C5FD] bg-[#DBEAFE] text-[#1D4ED8]";
  }
  return "border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB]";
}

export function JobsList({ jobs }: JobsListProps) {
  const { isManager, isWorker } = usePersona();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<JobStatus | "All">("All");
  const [resinFilter] = useState<ResinType | "All">("All");
  const [sortBy, setSortBy] = useState<JobSortOption>("created_desc");
  const [page, setPage] = useState(1);
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const [createJobOpen, setCreateJobOpen] = useState(false);

  const filteredJobs = useMemo(() => {
    const parsed = parseNaturalLanguageQuery(searchQuery);
    const textQuery = parsed.searchText.toLowerCase();

    return jobs.filter((job) => {
      const matchesResin =
        resinFilter === "All" || job.resinType === resinFilter;
      const matchesStage = statusFilter === "All" || job.status === statusFilter;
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
        matchesStage &&
        matchesStatus &&
        matchesPriority &&
        matchesClientHint &&
        matchesSearch
      );
    });
  }, [jobs, searchQuery, resinFilter, statusFilter]);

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
  }, [searchQuery, resinFilter, statusFilter, sortBy, jobs.length]);

  useEffect(() => {
    if (page > pages) setPage(pages);
  }, [page, pages]);

  return (
    <div className={`space-y-3 ${isWorker ? "worker-ui" : ""}`}>
      <CreateNewJobDrawer
        open={createJobOpen}
        onClose={() => setCreateJobOpen(false)}
        jobs={jobs}
      />
      {!isWorker && (
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-sm">
          <div className="grid gap-2 md:grid-cols-[minmax(0,1fr)_auto_auto_auto] md:items-center">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by job, customer, or contact..."
              className="h-[42px] rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-4 text-sm text-[#0F172A] outline-none placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
            />
            <label className="inline-flex h-[42px] items-center rounded-full border border-[#E2E8F0] bg-white px-3 text-[11px] font-semibold tracking-wide text-[#0F172A] focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/20">
              <span>ALL STAGES</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as JobStatus | "All")}
                className="ml-1 bg-transparent text-[11px] outline-none hover:text-[#2563EB]"
                aria-label="Filter stage"
              >
                <option value="All" />
                <option value="Pending" />
                <option value="Awaiting Manager Approval" />
                <option value="Ready to Manufacture" />
                <option value="In Fabrication" />
                <option value="Complete" />
              </select>
            </label>
            <button
              type="button"
              className="inline-flex h-[42px] items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-3 text-[11px] font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden />
              EXPORT PDF
            </button>
            <button
              type="button"
              onClick={() => setCreateJobOpen(true)}
              className="inline-flex h-[42px] items-center gap-1.5 rounded-full bg-[#2563EB] px-3 text-[11px] font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden />
              NEW JOB
            </button>
          </div>
        </section>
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
          <JobsTable
            jobs={pagedJobs}
            workerMode={isWorker}
            showManagerActions={isManager}
            expandedRowId={expandedRowId}
            onToggleExpanded={(id) =>
              setExpandedRowId((prev) => (prev === id ? null : id))
            }
          />
          <JobsCards jobs={pagedJobs} workerMode={isWorker} />
          {isWorker && (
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
          )}

        </>
      )}
    </div>
  );
}

const TH =
  "whitespace-nowrap px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-slate-500 align-middle";
const TD = "px-3 py-2.5 align-middle text-xs text-slate-700";

function JobRowActionsMenu({
  jobId,
  showEdit,
}: {
  jobId: string;
  showEdit: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const detailHref = `/jobs/${encodeURIComponent(jobId)}`;
  const editHref = `${detailHref}?edit=1`;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-slate-500 transition-colors hover:border-[#BFDBFE] hover:bg-[#F8FAFC] hover:text-[#2563EB]"
        aria-label={`Actions for ${jobId}`}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <MoreHorizontal className="h-4 w-4" aria-hidden />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-1 min-w-[9.5rem] overflow-hidden rounded-xl border border-[#E2E8F0] bg-white py-1 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            className="flex w-full px-3 py-2 text-left text-xs font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
            onClick={() => {
              setOpen(false);
              router.push(detailHref);
            }}
          >
            Open
          </button>
          {showEdit && (
            <button
              type="button"
              role="menuitem"
              className="flex w-full px-3 py-2 text-left text-xs font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
              onClick={() => {
                setOpen(false);
                router.push(editHref);
              }}
            >
              Edit
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function JobsTable({
  jobs,
  workerMode = false,
  showManagerActions = false,
  expandedRowId,
  onToggleExpanded,
}: {
  jobs: Job[];
  workerMode?: boolean;
  showManagerActions?: boolean;
  expandedRowId: string | null;
  onToggleExpanded: (id: string) => void;
}) {
  return (
    <div className="hidden overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white shadow-sm md:block">
      <div className="max-h-72 overflow-y-auto">
      <table
        className={`w-full table-fixed border-collapse ${workerMode ? "min-w-lg" : "min-w-[940px]"}`}
      >
        {workerMode ? (
          <colgroup>
            <col className="w-[18%]" />
            <col className="w-[42%]" />
            <col className="w-[20%]" />
            <col className="w-[20%]" />
          </colgroup>
        ) : (
          <colgroup>
            <col className="w-[17%]" />
            <col className="w-[24%]" />
            <col className="w-[15%]" />
            <col className="w-[16%]" />
            <col className="w-[16%]" />
            <col className="w-[12%]" />
          </colgroup>
        )}
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/90">
            <th className={`sticky top-0 z-10 bg-slate-50 ${TH} text-left`}>JOB #</th>
            <th className={`sticky top-0 z-10 bg-slate-50 ${TH} text-left`}>CUSTOMER</th>
            {!workerMode && <th className={`sticky top-0 z-10 bg-slate-50 ${TH} text-left`}>CONTACT</th>}
            {!workerMode && <th className={`sticky top-0 z-10 bg-slate-50 ${TH} text-left`}>DUE DATE</th>}
            {!workerMode && <th className={`sticky top-0 z-10 bg-slate-50 ${TH} text-left`}>STAGE</th>}
            <th className={`sticky top-0 z-10 bg-slate-50 ${TH} text-center`}>ACTIONS</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job, index) => {
            const expanded = expandedRowId === job.id;
            return (
              <Fragment key={job.id}>
                <tr
                  className={`border-b border-[#E2E8F0] transition-colors duration-150 ease-in-out hover:bg-[#F8FAFC] ${getJobRowClass(job, index % 2 === 0 ? "white" : "slate")}`}
                >
                  <td className={`${TD} text-left`}>
                    {workerMode ? (
                      <span className="font-semibold text-slate-900">{job.id}</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onToggleExpanded(job.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:text-blue-700"
                      >
                        <ChevronDown
                          className={`h-4 w-4 text-slate-500 transition-transform ${expanded ? "rotate-180" : ""}`}
                          aria-hidden
                        />
                        {job.id}
                      </button>
                    )}
                  </td>
                  <td className={`${TD} text-left`}>
                    <p className="truncate font-medium text-slate-900">{job.clientName}</p>
                    <p className="truncate text-[10px] text-slate-500">{job.projectName}</p>
                  </td>
                  {!workerMode && (
                    <td className={`${TD} text-left`}>
                      <p className="truncate text-xs text-slate-700">{job.clientContactName}</p>
                    </td>
                  )}
                  {!workerMode && <td className={`${TD} text-left tabular-nums`}>{formatDate(job.date)}</td>}
                  {!workerMode && (
                    <td className={`${TD} text-left`}>
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${getStageBadgeClass(job.status)}`}
                      >
                        {job.status === "In Fabrication"
                          ? "MANUFACTURING"
                          : job.status === "Complete"
                            ? "DELIVERED"
                            : "NOT STARTED"}
                      </span>
                    </td>
                  )}
                  {workerMode && <td className={`${TD} text-left tabular-nums`}>{formatDate(job.date)}</td>}
                  <td className={`${TD} text-center`}>
                    <div className="flex items-center justify-center">
                      <JobRowActionsMenu
                        jobId={job.id}
                        showEdit={showManagerActions}
                      />
                    </div>
                  </td>
                </tr>
                {expanded && !workerMode && (
                  <tr className="bg-slate-50/70">
                    <td colSpan={6} className="px-2.5 py-2">
                      <div className="grid gap-2 rounded-lg border border-slate-200 bg-white p-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <p className="font-semibold uppercase tracking-wide text-slate-500">Est. Hours</p>
                          <p className="mt-0.5 text-sm font-medium text-slate-900">
                            {job.estimatedHours == null ? "Not set" : formatEstimatedHours(job.estimatedHours)}
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold uppercase tracking-wide text-slate-500">Ready To Mfg</p>
                          <div className="mt-1">
                            <ReadyToManufactureIndicator job={job} />
                          </div>
                        </div>
                        <div className="sm:col-span-2">
                          <p className="font-semibold uppercase tracking-wide text-slate-500">Priority / Alerts</p>
                          <div className="mt-1">
                            <PriorityAlertsCell job={job} layout="inline" />
                          </div>
                        </div>
                        <div>
                          <p className="font-semibold uppercase tracking-wide text-slate-500">Date Created</p>
                          <p className="mt-0.5 text-sm text-slate-700">{formatCreatedDate(job.createdAt)}</p>
                        </div>
                        <div>
                          <p className="font-semibold uppercase tracking-wide text-slate-500">Resin</p>
                          <p className="mt-0.5 text-sm text-slate-700">{job.resinType}</p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
      </div>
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
              ? "border-[#93C5FD] bg-[#EFF6FF]"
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
                    <span className="text-[#2563EB]">Not set</span>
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
          : `min-h-[34px] border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 shadow-sm hover:border-blue-300 hover:bg-blue-50 ${fullWidth ? "w-full" : ""}`
      }`}
    >
      Open
      <ArrowRight className={workerMode ? "h-7 w-7" : "h-3.5 w-3.5"} aria-hidden />
    </Link>
  );
}
