"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CircleCheckBig,
  ClipboardList,
  Download,
  FileText,
  History,
  Mail,
  MapPin,
  MessageSquare,
  Package,
  Pencil,
  Phone,
  Settings,
  User,
} from "lucide-react";
import { ActivityAuditTrail } from "@/components/ActivityAuditTrail";
import { RaisedBySelect } from "@/components/RaisedBySelect";
import { JobTimelineAnalytics } from "@/components/JobTimelineAnalytics";
import { JobWorkflowExtrasSection } from "@/components/JobWorkflowExtrasSection";
import { ensurePrintDetails } from "@/lib/jobCardFormDefaults";
import {
  ensureWorkflowExtras,
  JOB_TYPE_OPTIONS,
} from "@/lib/jobWorkflowExtras";
import { formatCreatedDate, formatShortDate, jobPriorities } from "@/lib/mockData";
import type { Job, JobPriority } from "@/lib/types";
import {
  getAssignableWorkers,
  getWorkerDisplayName,
  resolveWorkerNameFromId,
} from "@/lib/workers";

interface JobWorkflowDashboardProps {
  job: Job;
  isSaving: boolean;
  saveError: string | null;
  saveSuccess?: boolean;
  auditRefreshKey?: number;
  onPrint: () => void;
  onSavePatch: (patch: Partial<Job>) => Promise<void>;
  onOpenFullEditor?: () => void;
}

const DRAWING_CHECKLIST = [
  { key: "measurements", label: "Measurements taken" },
  { key: "drawingCreated", label: "Drawing created" },
  { key: "clientApproved", label: "Client approved" },
  { key: "engineerApproved", label: "Engineer approved" },
  { key: "revAIssued", label: "Rev A issued" },
] as const;

type DrawingCheckKey = (typeof DRAWING_CHECKLIST)[number]["key"];

type DrawingCheckState = Record<DrawingCheckKey, boolean>;

const DEFAULT_DRAWING: DrawingCheckState = {
  measurements: false,
  drawingCreated: false,
  clientApproved: false,
  engineerApproved: false,
  revAIssued: false,
};

type JobFile = { name: string; category: string; time: string };

function formatDueLine(job: Job): string {
  const raw = job.dueDate ?? job.date;
  if (!raw) return "Due date not set";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return `Due ${raw}`;
  return `Due ${d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;
}

function loadDrawingChecklist(jobId: string): DrawingCheckState {
  const raw = window.localStorage.getItem(`frp-drawing-${jobId}`);
  if (!raw) return { ...DEFAULT_DRAWING };
  try {
    return { ...DEFAULT_DRAWING, ...(JSON.parse(raw) as DrawingCheckState) };
  } catch {
    return { ...DEFAULT_DRAWING };
  }
}

function loadFiles(job: Job): JobFile[] {
  const pd = ensurePrintDetails(job);
  const seed: JobFile[] = [];
  if (pd.purchaseOrderNo) {
    seed.push({
      name: `PO-${pd.purchaseOrderNo}.pdf`,
      category: "Purchase Order",
      time: "Attached",
    });
  } else if (pd.scopeLines?.length) {
    seed.push({
      name: "Job specification.pdf",
      category: "Specification",
      time: "Attached",
    });
  }
  const raw = window.localStorage.getItem(`frp-files-${job.id}`);
  if (!raw) return seed.length ? seed : [{ name: "recent_specification.pdf", category: "Specification", time: "2h ago" }];
  try {
    const parsed = JSON.parse(raw) as JobFile[];
    return Array.isArray(parsed) && parsed.length ? parsed : seed;
  } catch {
    return seed;
  }
}

function downloadDemoFile(fileName: string) {
  const blob = new Blob([`Demo export placeholder for ${fileName}`], {
    type: "application/pdf",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

export function JobWorkflowDashboard({
  job,
  isSaving,
  saveError,
  saveSuccess,
  auditRefreshKey = 0,
  onPrint,
  onSavePatch,
  onOpenFullEditor,
}: JobWorkflowDashboardProps) {
  const pd = ensurePrintDetails(job);
  const extras = ensureWorkflowExtras(pd.workflowExtras, job);
  const [showJobModal, setShowJobModal] = useState(false);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showInventoryModal, setShowInventoryModal] = useState(false);
  const [showFileModal, setShowFileModal] = useState(false);
  const [notes, setNotes] = useState<string[]>([]);
  const [noteDraft, setNoteDraft] = useState("");
  const [files, setFiles] = useState<JobFile[]>([]);
  const [drawingChecklist, setDrawingChecklist] = useState<DrawingCheckState>(DEFAULT_DRAWING);
  const [fileUploadDraft, setFileUploadDraft] = useState({
    fileName: "",
    category: "Specification",
  });
  const [customerDraft, setCustomerDraft] = useState({
    clientName: job.clientName,
    clientContactName: job.clientContactName ?? "",
    contactPhone: pd.contactPhone ?? "",
    contactEmail: pd.contactEmail ?? "",
    address:
      pd.deliveryInstructions?.trim() ||
      [pd.transportCompany, pd.freightAccount].filter(Boolean).join(" · ") ||
      "",
  });
  const [jobDraft, setJobDraft] = useState({
    projectName: job.projectName,
    status: job.status,
    dueDate: job.dueDate ?? "",
    priority: job.priority,
    manualInstructions: job.manualInstructions ?? "",
    assignedWorkerId: job.assignedWorkerId ?? "",
    raisedBy: pd.raisedBy ?? "",
    jobType: extras.jobType ?? JOB_TYPE_OPTIONS[0],
    projectedStartDate: extras.projectedStartDate ?? "",
  });
  const [inventoryDraft, setInventoryDraft] = useState({
    resinQty: extras.resinMatQty ?? "48",
    fiberQty: extras.fiberRollQty ?? "6",
  });

  const assignableWorkers = getAssignableWorkers();

  useEffect(() => {
    setFiles(loadFiles(job));
    setDrawingChecklist(loadDrawingChecklist(job.id));
    const raw = window.localStorage.getItem(`frp-notes-${job.id}`);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as string[];
        if (Array.isArray(parsed)) setNotes(parsed);
      } catch {
        // Ignore malformed demo cache.
      }
    }
  }, [job.id]);

  useEffect(() => {
    window.localStorage.setItem(`frp-notes-${job.id}`, JSON.stringify(notes));
  }, [job.id, notes]);

  useEffect(() => {
    window.localStorage.setItem(`frp-files-${job.id}`, JSON.stringify(files));
  }, [job.id, files]);

  useEffect(() => {
    window.localStorage.setItem(
      `frp-drawing-${job.id}`,
      JSON.stringify(drawingChecklist)
    );
  }, [job.id, drawingChecklist]);

  useEffect(() => {
    const nextPd = ensurePrintDetails(job);
    setCustomerDraft({
      clientName: job.clientName,
      clientContactName: job.clientContactName ?? "",
      contactPhone: nextPd.contactPhone ?? "",
      contactEmail: nextPd.contactEmail ?? "",
      address:
        nextPd.deliveryInstructions?.trim() ||
        [nextPd.transportCompany, nextPd.freightAccount].filter(Boolean).join(" · ") ||
        "",
    });
    const nextExtras = ensureWorkflowExtras(nextPd.workflowExtras, job);
    setJobDraft({
      projectName: job.projectName,
      status: job.status,
      dueDate: job.dueDate ?? "",
      priority: job.priority,
      manualInstructions: job.manualInstructions ?? "",
      assignedWorkerId: job.assignedWorkerId ?? "",
      raisedBy: nextPd.raisedBy ?? "",
      jobType: nextExtras.jobType ?? JOB_TYPE_OPTIONS[0],
      projectedStartDate: nextExtras.projectedStartDate ?? "",
    });
    setInventoryDraft({
      resinQty: nextExtras.resinMatQty ?? "48",
      fiberQty: nextExtras.fiberRollQty ?? "6",
    });
  }, [job]);

  const drawingDoneCount = useMemo(
    () => DRAWING_CHECKLIST.filter((item) => drawingChecklist[item.key]).length,
    [drawingChecklist]
  );

  const statusClass =
    job.status === "Complete"
      ? "status-pill status-pill--delivered"
      : job.status === "In Fabrication"
        ? "status-pill status-pill--manufacturing"
        : "status-pill status-pill--not-started";

  const systemNote = job.createdAt
    ? `Job created and added to the fabrication queue · ${formatCreatedDate(job.createdAt)}`
    : "Job created and added to the fabrication queue";

  const handleDrawingToggle = (key: DrawingCheckKey, checked: boolean) => {
    const next = { ...drawingChecklist, [key]: checked };
    setDrawingChecklist(next);

    const done = DRAWING_CHECKLIST.filter((item) => next[item.key]).length;
    if (done >= 5) {
      void onSavePatch({ status: "Ready to Manufacture" });
      return;
    }
    if (next.engineerApproved && next.clientApproved) {
      void onSavePatch({ status: "Awaiting Manager Approval" });
    }
  };

  const assignedLabel =
    job.assignedWorkerName || getWorkerDisplayName(job.assignedWorkerId);

  return (
    <div className="no-print mx-auto w-full max-w-7xl px-4 py-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/jobs" className="btn-ghost">
          <ArrowLeft className="h-4 w-4" />
          Back to Jobs
        </Link>
        <div className="flex flex-wrap gap-2">
          {onOpenFullEditor && (
            <button type="button" onClick={onOpenFullEditor} className="btn-secondary">
              Full editor
            </button>
          )}
          <button type="button" onClick={onPrint} className="btn-primary">
            <Download className="h-4 w-4" />
            Export PDF
          </button>
          <button
            type="button"
            className="rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
            onClick={() => {
              if (
                !window.confirm(
                  `Mark job ${job.id} as cancelled? This updates workflow status only.`
                )
              ) {
                return;
              }
              void onSavePatch({ status: "Cancelled" });
            }}
          >
            Delete
          </button>
        </div>
      </div>

      <JobTimelineAnalytics job={job} drawingDoneCount={drawingDoneCount} />

      <section className="mt-4 app-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-wide text-slate-400">{job.id}</p>
            <h1 className="text-2xl font-semibold text-[#111827]">{job.projectName}</h1>
            <p className="text-sm text-slate-600">{job.clientName}</p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-slate-500">
              <Calendar className="h-4 w-4 text-orange-500" aria-hidden />
              {formatDueLine(job)}
            </p>
          </div>
          <span className={statusClass}>
            {job.status === "Complete"
              ? "Delivered"
              : job.status === "In Fabrication"
                ? "Manufacturing"
                : "Not Started"}
          </span>
        </div>
      </section>

      <JobWorkflowExtrasSection
        job={job}
        pd={pd}
        isSaving={isSaving}
        onSavePatch={onSavePatch}
        onPrint={onPrint}
        onOpenFullEditor={onOpenFullEditor}
      />

      <section className="mt-4 grid gap-4 lg:grid-cols-3">
        <WidgetCard title="Customer Details" icon={User} onEdit={() => setShowCustomerModal(true)}>
          <CustomerRow icon={User} label="Contact" value={job.clientContactName || "—"} />
          <CustomerRow icon={Phone} label="Phone" value={pd.contactPhone?.trim() || "—"} />
          <CustomerRow icon={Mail} label="Email" value={pd.contactEmail?.trim() || "—"} />
          <CustomerRow
            icon={MapPin}
            label="Address"
            value={
              pd.deliveryInstructions?.trim() ||
              [pd.transportCompany, pd.freightAccount].filter(Boolean).join(" · ") ||
              "—"
            }
          />
        </WidgetCard>

        <WidgetCard title="Job Details" icon={Settings} onEdit={() => setShowJobModal(true)}>
          <p className="font-medium text-slate-800">{job.projectName}</p>
          <p className="text-sm text-slate-600">
            Assigned: {assignedLabel === "Unassigned" ? "Unassigned" : assignedLabel}
          </p>
          <p className="text-sm text-slate-600">
            {job.manualInstructions?.trim() || "No description provided."}
          </p>
          <span className="mt-1 inline-flex rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-700">
            {job.priority}
          </span>
          <p className="text-sm text-slate-500">
            Type: {extras.jobType} · Stage: {job.status}
          </p>
          <p className="text-sm text-slate-500">
            Due: {job.dueDate ? formatShortDate(job.dueDate) : "Not set"}
            {extras.projectedStartDate
              ? ` · Start: ${formatShortDate(extras.projectedStartDate)}`
              : ""}
          </p>
          <p className="text-sm text-slate-500">Raised by: {pd.raisedBy ?? "—"}</p>
        </WidgetCard>

        <WidgetCard title="Files" icon={FileText}>
          <div className="space-y-2">
            {files.slice(0, 2).map((file) => (
              <div
                key={`${file.name}-${file.time}`}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-700">{file.name}</p>
                  <p className="text-xs text-slate-500">
                    {file.category} · {file.time}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadDemoFile(file.name)}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] text-slate-500 transition-colors hover:border-orange-200 hover:text-orange-600"
                  aria-label={`Download ${file.name}`}
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="mt-2 w-full rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-sm font-semibold text-orange-700 transition-colors hover:bg-orange-100"
            onClick={() => setShowFileModal(true)}
          >
            Upload File
          </button>
        </WidgetCard>

        <WidgetCard title="Drawing" icon={ClipboardList}>
          <div className="space-y-2">
            {DRAWING_CHECKLIST.map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-2 text-sm hover:border-orange-200"
              >
                <input
                  type="checkbox"
                  checked={drawingChecklist[item.key]}
                  onChange={(e) => handleDrawingToggle(item.key, e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-300"
                />
                {item.label}
              </label>
            ))}
          </div>
        </WidgetCard>

        <WidgetCard title="Manufacturing" icon={CircleCheckBig}>
          <label className="mt-2 inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={job.status === "In Fabrication" || job.status === "Ready to Manufacture"}
              onChange={(e) =>
                void onSavePatch({
                  status: e.target.checked ? "In Fabrication" : "Pending",
                })
              }
              className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-300"
            />
            Ready to Manufacture
          </label>
        </WidgetCard>

        <WidgetCard title="Inventory" icon={Package} onEdit={() => setShowInventoryModal(true)}>
          <p className="text-sm">Resin Mat / Qty {inventoryDraft.resinQty} / In stock</p>
          <p className="text-sm text-amber-700">
            Fiber Roll / Qty {inventoryDraft.fiberQty} / Low stock
          </p>
        </WidgetCard>

        <WidgetCard title="Notes / Chat" icon={MessageSquare}>
          <article className="rounded-lg border border-[#E5E7EB] bg-slate-50 px-3 py-2 text-sm text-slate-700">
            <p className="font-semibold text-slate-800">System</p>
            <p className="mt-0.5">{systemNote}</p>
          </article>
          <div className="max-h-28 space-y-2 overflow-auto">
            {notes.length === 0 ? (
              <p className="text-sm text-slate-500">No team notes yet.</p>
            ) : (
              notes.map((n) => (
                <p
                  key={n}
                  className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-slate-700"
                >
                  {n}
                </p>
              ))
            )}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Add a note for the team..."
              className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] outline-none focus:border-orange-300/55"
            />
            <button
              type="button"
              className="btn-secondary px-4 py-2"
              onClick={() => {
                if (!noteDraft.trim()) return;
                setNotes((prev) =>
                  [`${new Date().toLocaleTimeString()} ${noteDraft.trim()}`, ...prev].slice(0, 24)
                );
                setNoteDraft("");
              }}
            >
              Post
            </button>
          </div>
        </WidgetCard>
      </section>

      <section className="mt-4">
        <div className="app-card overflow-hidden p-0">
          <div className="border-b border-[#E5E7EB] px-4 py-3 sm:px-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#111827]">
              <History className="h-4 w-4 text-[#F97316]" />
              Audit History
            </p>
            <p className="text-xs text-slate-500">Recent actions and system events</p>
          </div>
          <div className="[&_section]:border-0 [&_section]:shadow-none [&_section]:rounded-none">
            <ActivityAuditTrail jobId={job.id} refreshKey={auditRefreshKey} />
          </div>
        </div>
      </section>

      {(saveError || saveSuccess) && (
        <p
          className={`mt-4 rounded-xl border px-4 py-3 text-sm ${saveError ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}
        >
          {saveError || "Saved. PDF export reflects updated fields."}
        </p>
      )}

      <EditModal
        open={showCustomerModal}
        title="Edit Customer Details"
        onClose={() => setShowCustomerModal(false)}
      >
        <div className="space-y-3">
          <ModalField label="Company Name" value={customerDraft.clientName} onChange={(v) => setCustomerDraft((p) => ({ ...p, clientName: v }))} />
          <ModalField label="Contact Name" value={customerDraft.clientContactName} onChange={(v) => setCustomerDraft((p) => ({ ...p, clientContactName: v }))} />
          <ModalField label="Phone" value={customerDraft.contactPhone} onChange={(v) => setCustomerDraft((p) => ({ ...p, contactPhone: v }))} />
          <ModalField label="Email" value={customerDraft.contactEmail} onChange={(v) => setCustomerDraft((p) => ({ ...p, contactEmail: v }))} />
          <ModalField label="Address" value={customerDraft.address} onChange={(v) => setCustomerDraft((p) => ({ ...p, address: v }))} />
          <button
            className="btn-primary w-full"
            onClick={() =>
              void onSavePatch({
                clientName: customerDraft.clientName.trim() || job.clientName,
                clientContactName: customerDraft.clientContactName.trim(),
                printDetails: {
                  ...ensurePrintDetails(job),
                  contactPhone: customerDraft.contactPhone.trim(),
                  contactEmail: customerDraft.contactEmail.trim(),
                  deliveryInstructions: customerDraft.address.trim(),
                },
              }).then(() => setShowCustomerModal(false))
            }
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </EditModal>

      <EditModal open={showJobModal} title="Edit Job Details" onClose={() => setShowJobModal(false)}>
        <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-1">
          <ModalField label="Project Name" value={jobDraft.projectName} onChange={(v) => setJobDraft((p) => ({ ...p, projectName: v }))} />
          <label className="block text-sm font-medium text-slate-700">
            Assigned Staff
            <select
              value={jobDraft.assignedWorkerId}
              onChange={(e) => setJobDraft((p) => ({ ...p, assignedWorkerId: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
            >
              <option value="">Unassigned</option>
              {assignableWorkers.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.display_name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Description
            <textarea
              value={jobDraft.manualInstructions}
              onChange={(e) => setJobDraft((p) => ({ ...p, manualInstructions: e.target.value }))}
              rows={3}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Priority
            <select
              value={jobDraft.priority}
              onChange={(e) => setJobDraft((p) => ({ ...p, priority: e.target.value as JobPriority }))}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
            >
              {jobPriorities.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Raised by
            <RaisedBySelect
              variant="compact"
              value={jobDraft.raisedBy}
              onChange={(name) => setJobDraft((p) => ({ ...p, raisedBy: name }))}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Job type
            <select
              value={jobDraft.jobType}
              onChange={(e) => setJobDraft((p) => ({ ...p, jobType: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
            >
              {JOB_TYPE_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Projected start date
            <input
              type="date"
              value={jobDraft.projectedStartDate}
              onChange={(e) =>
                setJobDraft((p) => ({ ...p, projectedStartDate: e.target.value }))
              }
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Stage / status
            <select
              value={jobDraft.status}
              onChange={(e) => setJobDraft((p) => ({ ...p, status: e.target.value as Job["status"] }))}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
            >
              <option value="Pending">Pending</option>
              <option value="Awaiting Manager Approval">Awaiting Manager Approval</option>
              <option value="Ready to Manufacture">Ready to Manufacture</option>
              <option value="In Fabrication">In Fabrication</option>
              <option value="Complete">Complete</option>
              <option value="On Hold">On Hold</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Due Date
            <input
              type="date"
              value={jobDraft.dueDate}
              onChange={(e) => setJobDraft((p) => ({ ...p, dueDate: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
            />
          </label>
          <button
            className="btn-primary w-full"
            onClick={() => {
              const workerId = jobDraft.assignedWorkerId || null;
              void onSavePatch({
                projectName: jobDraft.projectName.trim() || job.projectName,
                status: jobDraft.status,
                dueDate: jobDraft.dueDate.trim() || null,
                priority: jobDraft.priority,
                manualInstructions: jobDraft.manualInstructions,
                assignedWorkerId: workerId,
                assignedWorkerName: resolveWorkerNameFromId(workerId),
                printDetails: {
                  ...ensurePrintDetails(job),
                  raisedBy: jobDraft.raisedBy,
                  workflowExtras: {
                    ...ensureWorkflowExtras(pd.workflowExtras, job),
                    jobType: jobDraft.jobType,
                    projectedStartDate: jobDraft.projectedStartDate,
                  },
                },
              }).then(() => setShowJobModal(false));
            }}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </EditModal>

      <EditModal open={showInventoryModal} title="Inventory Editor" onClose={() => setShowInventoryModal(false)}>
        <div className="space-y-3">
          <ModalField label="Resin Mat Qty" value={inventoryDraft.resinQty} onChange={(v) => setInventoryDraft((p) => ({ ...p, resinQty: v }))} type="number" />
          <ModalField label="Fiber Roll Qty" value={inventoryDraft.fiberQty} onChange={(v) => setInventoryDraft((p) => ({ ...p, fiberQty: v }))} type="number" />
          <button
            className="btn-primary w-full"
            disabled={isSaving}
            onClick={() =>
              void onSavePatch({
                printDetails: {
                  ...pd,
                  workflowExtras: {
                    ...extras,
                    resinMatQty: inventoryDraft.resinQty,
                    fiberRollQty: inventoryDraft.fiberQty,
                  },
                },
              }).then(() => setShowInventoryModal(false))
            }
          >
            {isSaving ? "Saving…" : "Save inventory"}
          </button>
        </div>
      </EditModal>

      <EditModal open={showFileModal} title="Upload File" onClose={() => setShowFileModal(false)}>
        <div className="space-y-3">
          <label className="block text-sm font-medium text-slate-700">
            Select File
            <input
              type="file"
              onChange={(e) =>
                setFileUploadDraft((prev) => ({
                  ...prev,
                  fileName: e.target.files?.[0]?.name ?? "",
                }))
              }
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-orange-50 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-orange-700"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Select Category
            <select
              value={fileUploadDraft.category}
              onChange={(e) => setFileUploadDraft((prev) => ({ ...prev, category: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
            >
              <option value="Specification">Specification</option>
              <option value="Drawing">Drawing</option>
              <option value="Purchase Order">Purchase Order</option>
              <option value="QA Document">QA Document</option>
              <option value="Delivery">Delivery</option>
              <option value="Other">Other</option>
            </select>
          </label>
          <button
            className="btn-primary w-full"
            onClick={() => {
              if (!fileUploadDraft.fileName.trim()) return;
              setFiles((prev) => [
                { name: fileUploadDraft.fileName, category: fileUploadDraft.category, time: "just now" },
                ...prev,
              ]);
              setFileUploadDraft({ fileName: "", category: "Specification" });
              setShowFileModal(false);
            }}
          >
            Save File
          </button>
        </div>
      </EditModal>
    </div>
  );
}

function WidgetCard({
  title,
  icon: Icon,
  children,
  onEdit,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  onEdit?: () => void;
}) {
  return (
    <article className="group app-card-interactive p-4 sm:p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-semibold text-[#111827]">
          <Icon className="h-4 w-4 text-[#F97316]" />
          {title}
        </p>
        {onEdit && (
          <button
            type="button"
            className="rounded-lg border border-[#E5E7EB] p-1.5 text-slate-500 opacity-0 pointer-events-none transition-opacity duration-150 hover:border-orange-200 hover:text-[#111827] group-hover:opacity-100 group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:pointer-events-auto focus:opacity-100"
            onClick={onEdit}
            aria-label={`Edit ${title}`}
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      <div className="space-y-1 text-sm text-slate-700">{children}</div>
    </article>
  );
}

function CustomerRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        <p className="break-words text-sm text-slate-700">{value}</p>
      </div>
    </div>
  );
}

function ModalField({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] outline-none focus:border-orange-300"
      />
    </label>
  );
}

function EditModal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 p-4 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-md rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[#111827]">{title}</h3>
          <button
            type="button"
            className="rounded-lg border border-[#E5E7EB] px-2 py-1 text-xs text-slate-600 hover:border-orange-200"
            onClick={onClose}
          >
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
