import type { Job, ResinType } from "./types";

const DEFAULT_INSTRUCTIONS =
  "Verify mould release, gel coat specification, and resin batch certificate before lay-up. Confirm composite mesh geometry and cut dimensions against the approved engineering drawing.";

export const jobs: Job[] = [
  {
    id: "JOB-031",
    clientName: "Rio Tinto",
    projectName: "Critical-Access Aerospace Walkway — Pit 4",
    date: "2026-05-14",
    dueDate: "2026-05-20",
    estimatedHours: 22.0,
    resinType: "Vinyl Ester",
    status: "Ready to Manufacture",
    priority: "RUSH",
    alert: null,
    manufacturingRequired: true,
    installRequired: true,
    qaCompleted: false,
    clientContactName: "Sarah Chen",
    assignedWorkerId: "w1",
    manualInstructions: `${DEFAULT_INSTRUCTIONS} RUSH program — coordinate with site supervisor before dispatch.`,
  },
  {
    id: "JOB-030",
    clientName: "BHP",
    projectName: "Aerospace-Grade ISO Grating — Processing Deck",
    date: "2026-05-12",
    dueDate: "2026-06-02",
    estimatedHours: 11.5,
    resinType: "Isophthalic Polyester",
    status: "Awaiting Manager Approval",
    priority: "High",
    alert: "Low resin inventory — procurement review",
    manufacturingRequired: true,
    installRequired: false,
    qaCompleted: false,
    clientContactName: "David Okonkwo",
    assignedWorkerId: "w1",
    manualInstructions: DEFAULT_INSTRUCTIONS,
  },
  {
    id: "JOB-029",
    clientName: "Water Corp",
    projectName: "Precision FRP Handrail Assembly — Pump Station 7",
    date: "2026-05-11",
    dueDate: "2026-05-25",
    estimatedHours: null,
    resinType: "Vinyl Ester",
    status: "Awaiting Manager Approval",
    priority: "Normal",
    alert: null,
    manufacturingRequired: true,
    installRequired: true,
    qaCompleted: false,
    clientContactName: "Emma Walsh",
    assignedWorkerId: null,
    manualInstructions: DEFAULT_INSTRUCTIONS,
  },
  {
    id: "JOB-028",
    clientName: "FMG",
    projectName: "High-Performance Chemical Trench Enclosure — Hub South",
    date: "2026-05-09",
    dueDate: "2026-05-22",
    estimatedHours: 14.0,
    resinType: "Phenolic",
    status: "In Fabrication",
    priority: "High",
    alert: null,
    manufacturingRequired: true,
    installRequired: false,
    qaCompleted: false,
    clientContactName: "James Liu",
    assignedWorkerId: "w2",
    manualInstructions: `${DEFAULT_INSTRUCTIONS} Phenolic cure cycle — maintain elevated temperature per batch sheet.`,
  },
  {
    id: "JOB-027",
    clientName: "Rio Tinto",
    projectName: "Engineered Composite Stair Treads — Access Platform",
    date: "2026-05-07",
    dueDate: "2026-05-24",
    estimatedHours: 19.0,
    resinType: "Vinyl Ester",
    status: "Ready to Manufacture",
    priority: "Normal",
    alert: "Pending composite materials",
    manufacturingRequired: true,
    installRequired: true,
    qaCompleted: false,
    clientContactName: "Sarah Chen",
    assignedWorkerId: "w4",
    manualInstructions: DEFAULT_INSTRUCTIONS,
  },
  {
    id: "JOB-026",
    clientName: "BHP",
    projectName: "Structural Cable Tray Supports — Line 3",
    date: "2026-05-05",
    dueDate: "2026-05-28",
    estimatedHours: 9.0,
    resinType: "Isophthalic Polyester",
    status: "In Fabrication",
    priority: "RUSH",
    alert: null,
    manufacturingRequired: true,
    installRequired: false,
    qaCompleted: false,
    clientContactName: "David Okonkwo",
    assignedWorkerId: "w5",
    manualInstructions: `${DEFAULT_INSTRUCTIONS} RUSH — prioritize bay 2 lay-up sequence.`,
  },
  {
    id: "JOB-025",
    clientName: "Water Corp",
    projectName: "Anti-Slip Aerospace-Grade Grating — Filtration Building",
    date: "2026-05-02",
    dueDate: "2026-05-26",
    estimatedHours: 16.5,
    resinType: "Isophthalic Polyester",
    status: "Ready to Manufacture",
    priority: "Normal",
    alert: "Pending composite materials",
    manufacturingRequired: true,
    installRequired: true,
    qaCompleted: false,
    clientContactName: "Emma Walsh",
    assignedWorkerId: "w4",
    manualInstructions: DEFAULT_INSTRUCTIONS,
  },
];

export interface ScheduleEntry {
  estimatedDate: string;
  jobCode: string;
  assignedTo: string;
  completionPercent: number;
}

export const scheduleEntries: ScheduleEntry[] = [
  {
    estimatedDate: "2026-05-20",
    jobCode: "JOB-031",
    assignedTo: "M. Henderson",
    completionPercent: 35,
  },
  {
    estimatedDate: "2026-05-22",
    jobCode: "JOB-028",
    assignedTo: "S. Patel",
    completionPercent: 60,
  },
  {
    estimatedDate: "2026-05-24",
    jobCode: "JOB-027",
    assignedTo: "J. Morrison",
    completionPercent: 15,
  },
  {
    estimatedDate: "2026-05-26",
    jobCode: "JOB-025",
    assignedTo: "J. Morrison",
    completionPercent: 0,
  },
  {
    estimatedDate: "2026-05-28",
    jobCode: "JOB-026",
    assignedTo: "T. Williams",
    completionPercent: 75,
  },
  {
    estimatedDate: "2026-06-02",
    jobCode: "JOB-030",
    assignedTo: "M. Henderson",
    completionPercent: 0,
  },
];

export const resinTypes: ResinType[] = [
  "Isophthalic Polyester",
  "Vinyl Ester",
  "Phenolic",
];

export const jobStatuses: Job["status"][] = [
  "Awaiting Manager Approval",
  "Ready to Manufacture",
  "In Fabrication",
];

export const jobPriorities: Job["priority"][] = ["Normal", "High", "RUSH"];

export function getJobById(id: string): Job | undefined {
  return jobs.find((job) => job.id === id);
}

export function isReadyToManufacture(job: Job): boolean {
  return job.status === "Ready to Manufacture";
}

/** Jobs that should not be scheduled until materials/resin issues are resolved */
export function hasSchedulingBlockAlert(job: Job): boolean {
  if (!job.alert) return false;
  const lower = job.alert.toLowerCase();
  return (
    lower.includes("pending") ||
    lower.includes("low resin") ||
    lower.includes("inventory") ||
    lower.includes("stock")
  );
}

export function formatEstimatedHours(hours: number | null): string {
  if (hours == null) return "—";
  return `${hours} hrs`;
}

export function formatEstimatedHoursLong(hours: number | null): string {
  if (hours == null) return "Not estimated";
  return `${hours} hours`;
}

export function formatYesNo(value: boolean): string {
  return value ? "Yes" : "No";
}

export function getReadyToManufactureChartData(jobList: Job[]) {
  const yes = jobList.filter(isReadyToManufacture).length;
  const no = jobList.length - yes;
  return [
    { name: "Yes", value: yes, fill: "#2563eb" },
    { name: "No", value: no, fill: "#cbd5e1" },
  ];
}

export function formatDate(isoDate: string): string {
  return new Date(isoDate + "T12:00:00").toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatShortDate(isoDate: string): string {
  return new Date(isoDate + "T12:00:00").toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
