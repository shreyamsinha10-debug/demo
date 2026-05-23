import type { Job, JobCardClipRow, JobCardPack, JobCardPrintDetails, JobPriority, JobStatus, ResinType } from "@/lib/types";
import { resolveWorkerIdFromName } from "@/lib/workers";

export interface DbJobRow {
  id: string;
  quote_id: string | null;
  workflow_status: string;
  priority: string;
  date_raised: string;
  due_date: string;
  raised_by: string;
  customer_name: string;
  project_name: string;
  transport_company: string | null;
  freight_account_number: string | null;
  consignment_note_number: string | null;
  despatch_date: string | null;
  delivery_docket_number: string | null;
  delivery_instructions: string | null;
  pack_dimensions: string | null;
  construction_type: string | null;
  product_category: string | null;
  mesh_size: string | null;
  thickness_mm: string | null;
  resin_type: string | null;
  finish_type: string | null;
  colour: string | null;
  nosing_colour: string | null;
  estimated_hours: number | null;
  alert_message: string | null;
  assigned_worker_name?: string | null;
  manual_instructions?: string | null;
  created_at: string;
}

function resinToUi(resin: string | null): ResinType {
  const r = (resin ?? "").toUpperCase();
  if (r.includes("VE") || r === "VEFR") return "Vinyl Ester";
  if (r.includes("PHEN")) return "Phenolic";
  return "Isophthalic Polyester";
}

function normalizeStatus(status: string): JobStatus {
  const allowed: JobStatus[] = [
    "Pending",
    "Awaiting Manager Approval",
    "Ready to Manufacture",
    "In Fabrication",
    "On Hold",
    "Complete",
    "Cancelled",
  ];
  if (allowed.includes(status as JobStatus)) return status as JobStatus;
  return "Pending";
}

function parsePacks(raw: string | null): [JobCardPack, JobCardPack, JobCardPack] {
  const empty: JobCardPack = { length: "", width: "", height: "", weightKg: "" };
  if (!raw) return [empty, empty, empty];
  try {
    const arr = JSON.parse(raw) as JobCardPack[];
    return [
      { ...empty, ...(arr[0] ?? {}) },
      { ...empty, ...(arr[1] ?? {}) },
      { ...empty, ...(arr[2] ?? {}) },
    ];
  } catch {
    return [empty, empty, empty];
  }
}

export function dbRowToJob(row: DbJobRow): Job {
  const printDetails: JobCardPrintDetails = {
    raisedBy: row.raised_by,
    transportCompany: row.transport_company ?? "",
    freightAccount: row.freight_account_number ?? "",
    consignmentNote: row.consignment_note_number ?? "",
    despatchDate: row.despatch_date ?? "",
    deliveryDocket: row.delivery_docket_number ?? "",
    deliveryInstructions: row.delivery_instructions ?? "",
    scopeType: row.product_category ?? "",
    thickness: row.thickness_mm ?? "",
    mesh: row.mesh_size ?? "",
    colour: row.colour ?? "",
    finish: row.finish_type ?? "",
    scopeLines: [row.project_name],
    clipRows: [] as JobCardClipRow[],
    packs: parsePacks(row.pack_dimensions),
  };

  return {
    id: row.id,
    clientName: row.customer_name,
    projectName: row.project_name,
    date: row.date_raised,
    dueDate: row.due_date,
    estimatedHours: row.estimated_hours,
    resinType: resinToUi(row.resin_type),
    status: normalizeStatus(row.workflow_status),
    priority: row.priority as JobPriority,
    alert: row.alert_message,
    manufacturingRequired: true,
    installRequired: false,
    qaCompleted: false,
    clientContactName: "",
    assignedWorkerId: resolveWorkerIdFromName(row.assigned_worker_name ?? null),
    assignedWorkerName: row.assigned_worker_name ?? null,
    manualInstructions: row.manual_instructions ?? "",
    printDetails,
    createdAt: row.created_at,
  };
}

export function jobToDbUpdate(job: Job): Record<string, unknown> {
  const p = job.printDetails ?? {};
  return {
    workflow_status: job.status,
    priority: job.priority,
    date_raised: job.date,
    due_date: job.dueDate,
    raised_by: p.raisedBy || job.printDetails?.raisedBy || "—",
    customer_name: job.clientName,
    project_name: job.projectName,
    transport_company: p.transportCompany || null,
    freight_account_number: p.freightAccount || null,
    consignment_note_number: p.consignmentNote || null,
    despatch_date: p.despatchDate || null,
    delivery_docket_number: p.deliveryDocket || null,
    delivery_instructions: p.deliveryInstructions || null,
    pack_dimensions: p.packs ? JSON.stringify(p.packs) : null,
    product_category: p.scopeType || null,
    thickness_mm: p.thickness || null,
    mesh_size: p.mesh || null,
    colour: p.colour || null,
    finish_type: p.finish || null,
    estimated_hours: job.estimatedHours,
    alert_message: job.alert,
    assigned_worker_name: job.assignedWorkerName ?? null,
  };
}
