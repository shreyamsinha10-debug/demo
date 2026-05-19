"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Camera,
  Clock,
  Download,
  Factory,
  FlaskConical,
  Pencil,
  Save,
  Tag,
} from "lucide-react";
import { AiButton } from "@/components/ai/AiButton";
import { InlineSmartHint } from "@/components/InlineSmartHint";
import { AiFieldBadge } from "@/components/ai/AiFieldBadge";
import { JobQrCode } from "@/components/JobQrCode";
import { PriorityAlertsCell } from "@/components/PriorityAlertsCell";
import { ActivityAuditTrail } from "@/components/ActivityAuditTrail";
import { QaTraceabilitySection } from "@/components/QaTraceabilitySection";
import { StatusBadge } from "@/components/StatusBadge";
import { generateAiEstimate } from "@/lib/aiMock";
import {
  formatDate,
  formatEstimatedHoursLong,
  resinTypes,
} from "@/lib/mockData";
import { usePersona } from "@/context/PersonaContext";
import type { Job, ResinType } from "@/lib/types";

interface JobCardProps {
  initialJob: Job;
}

export function JobCard({ initialJob }: JobCardProps) {
  const [job, setJob] = useState<Job>(initialJob);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<Job>(initialJob);
  const [aiSuggestedMaterial, setAiSuggestedMaterial] = useState<string | null>(
    null
  );
  const [aiFieldsActive, setAiFieldsActive] = useState(false);
  const [isAiEstimating, setIsAiEstimating] = useState(false);
  const [jobCompleted, setJobCompleted] = useState(false);
  const [qaPhotoCaptured, setQaPhotoCaptured] = useState(false);
  const { isManager, isWorker } = usePersona();

  useEffect(() => {
    if (!isWorker) return;
    if (isEditing) {
      setIsEditing(false);
      setDraft(job);
    }
    setAiSuggestedMaterial(null);
    setAiFieldsActive(false);
    setIsAiEstimating(false);
  }, [isWorker, isEditing, job]);

  const jobNumber = job.id.replace("JOB-", "");

  const handlePrint = () => {
    window.print();
  };

  const handleSave = () => {
    setJob(draft);
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setDraft(job);
    setIsEditing(false);
  };

  const aiEstimateTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  useEffect(() => {
    return () => {
      if (aiEstimateTimeoutRef.current) {
        clearTimeout(aiEstimateTimeoutRef.current);
      }
    };
  }, []);

  const handleAiEstimate = () => {
    if (isAiEstimating) return;

    if (aiEstimateTimeoutRef.current) {
      clearTimeout(aiEstimateTimeoutRef.current);
    }

    setIsAiEstimating(true);
    setAiFieldsActive(false);

    aiEstimateTimeoutRef.current = setTimeout(() => {
      const result = generateAiEstimate(job);
      const updated = { ...job, estimatedHours: result.estimatedHours };
      setJob(updated);
      setDraft(updated);
      setAiSuggestedMaterial(result.aiSuggestedMaterial);
      setAiFieldsActive(true);
      setIsAiEstimating(false);
      aiEstimateTimeoutRef.current = null;
    }, 1500);
  };

  const display = isEditing ? draft : job;

  const aiFieldClass =
    "border border-violet-300 bg-violet-50 ring-1 ring-violet-200";

  const inputClass =
    "mt-2 w-full min-h-[52px] rounded-xl border border-slate-200 bg-white px-4 text-lg font-medium text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";

  return (
    <main
      className={`min-h-screen bg-slate-50 print:bg-white ${isWorker ? "worker-ui" : ""}`}
    >
      <div className="mx-auto max-w-3xl px-4 py-6 print:max-w-none print:p-0 sm:px-6 sm:py-10">
        <Link
          href="/jobs"
          className={`no-print btn-ghost mb-6 ${isWorker ? "min-h-[56px] text-lg" : ""}`}
        >
          <ArrowLeft className="h-5 w-5" aria-hidden />
          Back to Jobs
        </Link>

        <article
          id="job-card-print"
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-md print:rounded-none print:border print:border-slate-300 print:bg-white print:text-black print:shadow-none"
        >
          <header className="relative border-b border-slate-200 bg-white px-6 py-8 print:border-b print:border-slate-300 print:bg-white print:py-6 print:pr-36 sm:px-8">
            <div className="absolute top-4 right-4 hidden rounded-xl border border-slate-300 bg-white p-2 print:block">
              <JobQrCode jobId={display.id} size={96} />
              <p className="mt-1 max-w-[96px] text-center text-base font-semibold leading-tight text-slate-900">
                Scan to update
              </p>
            </div>
            <p className="text-base font-medium uppercase tracking-widest text-blue-600 print:text-slate-600">
              Factory Traveler Card
            </p>
            <p className="mt-1 text-base text-slate-500 print:text-slate-600">
              FRP Engineering
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Job #{jobNumber}
            </h1>
            {isEditing ? (
              <label className="mt-4 block">
                <span className="text-base font-medium text-slate-600">
                  Project Name
                </span>
                <input
                  type="text"
                  value={draft.projectName}
                  onChange={(e) =>
                    setDraft({ ...draft, projectName: e.target.value })
                  }
                  className={inputClass}
                />
              </label>
            ) : (
              <p className="mt-3 text-lg font-medium text-slate-700 sm:text-xl">
                {display.projectName}
              </p>
            )}
          </header>

          {isManager && (
            <div className="no-print space-y-4 border-b border-violet-200 bg-violet-50 px-6 py-6 sm:px-8">
              <InlineSmartHint variant="indigo">
                Click the AI button to automatically calculate required resin
                and man-hours from historical composite data.
              </InlineSmartHint>
              <AiButton onClick={handleAiEstimate} loading={isAiEstimating}>
                AI: Auto-Estimate Materials &amp; Time
              </AiButton>
              {job.estimatedHours == null &&
                !isAiEstimating &&
                !aiFieldsActive && (
                  <p className="text-base font-medium text-amber-700">
                    No estimate on file — AI can calculate hours and materials
                    from similar programs.
                  </p>
                )}
              {isAiEstimating && (
                <p
                  className="text-base font-medium text-violet-700"
                  role="status"
                  aria-live="polite"
                >
                  Analyzing similar FRP programs and resin specifications…
                </p>
              )}
            </div>
          )}

          <div className="space-y-6 px-6 py-8 print:p-6 sm:px-8">
            <div className="no-print flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start">
              <StatusBadge status={display.status} />
              {isManager && <PriorityAlertsCell job={display} />}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 print:border print:border-slate-300 print:bg-white">
              <p className="text-base font-medium text-slate-500 print:text-slate-600">
                Client
              </p>
              {isEditing ? (
                <input
                  type="text"
                  value={draft.clientName}
                  onChange={(e) =>
                    setDraft({ ...draft, clientName: e.target.value })
                  }
                  className={inputClass}
                />
              ) : (
                <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                  {display.clientName}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-blue-100 bg-blue-50 p-6 print:border print:border-slate-300 print:bg-white">
              <p className="text-base font-medium text-slate-500 print:text-slate-600">
                Resin Type
              </p>
              {isEditing ? (
                <select
                  value={draft.resinType}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      resinType: e.target.value as ResinType,
                    })
                  }
                  className={inputClass}
                >
                  {resinTypes.map((resin) => (
                    <option key={resin} value={resin}>
                      {resin}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">
                  {display.resinType}
                </p>
              )}
            </div>

            {isManager && (isAiEstimating || aiSuggestedMaterial) && (
              <div
                className={`no-print rounded-xl p-6 transition-all duration-150 ${
                  isAiEstimating
                    ? "border border-violet-200 bg-violet-50"
                    : aiFieldClass
                }`}
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-base font-medium text-slate-600">
                    AI Suggested Material
                  </p>
                  {aiFieldsActive && !isAiEstimating && <AiFieldBadge />}
                </div>
                {isAiEstimating ? (
                  <div className="space-y-2" aria-hidden>
                    <div className="h-5 animate-pulse rounded-md bg-violet-200" />
                    <div className="h-5 w-[80%] animate-pulse rounded-md bg-violet-100" />
                  </div>
                ) : (
                  aiSuggestedMaterial && (
                    <p className="text-lg font-semibold text-slate-900">
                      {aiSuggestedMaterial}
                    </p>
                  )
                )}
              </div>
            )}

            <dl className="grid gap-5 sm:grid-cols-2">
              <DetailItem icon={Tag} label="Job ID" value={display.id} />
              <DetailItem
                icon={Building2}
                label="Client Name"
                value={display.clientName}
              />
              <DetailItem
                icon={Factory}
                label="Project Name"
                value={display.projectName}
              />
              <DetailItem
                icon={FlaskConical}
                label="Resin Type"
                value={display.resinType}
              />
              <DetailItem
                icon={Calendar}
                label="Date Received"
                value={formatDate(display.date)}
              />
              {isEditing ? (
                <div className="flex gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:col-span-2">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white">
                    <Clock className="h-7 w-7 text-slate-400" aria-hidden />
                  </div>
                  <label className="flex-1">
                    <span className="text-base font-medium text-slate-500">
                      Estimated Fabrication Hours
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={draft.estimatedHours ?? ""}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          estimatedHours:
                            e.target.value === ""
                              ? null
                              : parseFloat(e.target.value) || 0,
                        })
                      }
                      className={inputClass}
                    />
                  </label>
                </div>
              ) : isAiEstimating ? (
                <div className="rounded-xl border border-violet-200 bg-violet-50 p-5 sm:col-span-2">
                  <p className="text-base font-medium text-slate-500">
                    Estimated Fabrication Hours
                  </p>
                  <div className="mt-3 h-8 w-32 animate-pulse rounded-md bg-violet-200" />
                </div>
              ) : (
                <div
                  className={`flex gap-4 rounded-xl p-5 sm:col-span-2 ${
                    aiFieldsActive
                      ? aiFieldClass
                      : "border border-slate-200 bg-slate-50"
                  }`}
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white">
                    <Clock className="h-7 w-7 text-slate-400" aria-hidden />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <dt className="text-base font-medium text-slate-500">
                        Estimated Fabrication Hours
                      </dt>
                      {aiFieldsActive && <AiFieldBadge />}
                    </div>
                    <dd
                      className={`mt-1 text-lg font-semibold ${
                        display.estimatedHours == null
                          ? "text-amber-700"
                          : "text-slate-900"
                      }`}
                    >
                      {formatEstimatedHoursLong(display.estimatedHours)}
                    </dd>
                  </div>
                </div>
              )}
            </dl>

            <QaTraceabilitySection jobId={display.id} />

            <section className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 print:border print:border-slate-300 print:bg-white">
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                Fabrication Instructions
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Verify mould release, gel coat specification, and resin batch
                certificate before lay-up. Confirm composite mesh geometry and
                cut dimensions against the approved engineering drawing. Manager
                sign-off required before releasing to the fabrication bay.
              </p>
            </section>

            {isManager && aiSuggestedMaterial && (
              <p className="hidden text-base text-slate-800 print:block">
                <strong>AI Material:</strong> {aiSuggestedMaterial}
              </p>
            )}
            <div className="hidden space-y-2 print:block">
              <p className="text-base font-semibold text-slate-600">Status</p>
              <p className="text-lg font-bold text-slate-900">
                {display.status}
              </p>
              <p className="text-base font-semibold text-slate-600">Priority</p>
              <p className="text-lg font-bold text-slate-900">
                {display.priority}
              </p>
              {display.alert && (
                <>
                  <p className="text-base font-semibold text-slate-600">
                    Alert
                  </p>
                  <p className="text-base font-bold text-amber-900">
                    {display.alert}
                  </p>
                </>
              )}
            </div>
            <p className="hidden text-base text-slate-600 print:block">
              Printed {new Date().toLocaleString("en-AU")} — FRP Engineering
              Factory Traveler
            </p>

            {isManager && <ActivityAuditTrail />}
          </div>

          <footer
            className={`no-print border-t border-slate-200 bg-slate-50 ${
              isWorker ? "px-6 py-8 sm:px-8" : "flex flex-col gap-4 px-6 py-7 sm:px-8"
            }`}
          >
            {isWorker ? (
              <div className="flex flex-col gap-5">
                {jobCompleted ? (
                  <p
                    className="rounded-xl border border-blue-200 bg-blue-50 px-6 py-5 text-center text-lg font-semibold text-blue-800"
                    role="status"
                  >
                    Job marked complete — sent to manager for sign-off.
                  </p>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setQaPhotoCaptured(true)}
                      className={`inline-flex min-h-[80px] w-full items-center justify-center gap-3 rounded-xl border px-8 py-5 text-xl font-semibold transition-all duration-150 ease-in-out ${
                        qaPhotoCaptured
                          ? "border-blue-300 bg-blue-50 text-blue-800"
                          : "border-slate-200 bg-white text-slate-900 shadow-sm hover:border-blue-300 hover:bg-blue-50"
                      }`}
                    >
                      <Camera className="h-8 w-8 shrink-0" aria-hidden />
                      {qaPhotoCaptured
                        ? "QA Photo Captured"
                        : "Capture QA Photo (Required)"}
                    </button>
                    <p className="text-center text-base italic text-slate-600">
                      Snap a photo of the completed fabrication for the client
                      dossier.
                    </p>
                    <button
                      type="button"
                      onClick={() => setJobCompleted(true)}
                      disabled={!qaPhotoCaptured}
                      className="btn-primary min-h-[88px] w-full justify-center text-xl disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
                    >
                      Mark Job as Complete
                    </button>
                  </>
                )}
              </div>
            ) : isEditing ? (
              <>
                <button
                  type="button"
                  onClick={handleSave}
                  className="btn-primary min-h-[64px] w-full justify-center"
                >
                  <Save className="h-6 w-6" aria-hidden />
                  Save
                </button>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="btn-secondary min-h-[64px] w-full justify-center"
                >
                  Cancel
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setDraft(job);
                    setIsEditing(true);
                  }}
                  className="btn-secondary min-h-[64px] w-full justify-center"
                >
                  <Pencil className="h-6 w-6" aria-hidden />
                  Edit Details
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="btn-primary min-h-[64px] w-full justify-center"
                >
                  <Download className="h-6 w-6" aria-hidden />
                  Download Job Card (PDF)
                </button>
              </div>
            )}
          </footer>
        </article>
      </div>
    </main>
  );
}

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 print:border print:border-slate-300 print:bg-white">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white print:border-slate-300 print:bg-slate-100">
        <Icon className="h-7 w-7 text-slate-400 print:text-slate-700" aria-hidden />
      </div>
      <div>
        <dt className="text-base font-medium text-slate-500 print:text-slate-600">
          {label}
        </dt>
        <dd className="mt-1 text-lg font-semibold tracking-tight text-slate-900">
          {value}
        </dd>
      </div>
    </div>
  );
}
