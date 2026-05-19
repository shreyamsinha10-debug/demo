export type JobStatus =
  | "Awaiting Manager Approval"
  | "Ready to Manufacture"
  | "In Fabrication";

export type ResinType =
  | "Isophthalic Polyester"
  | "Vinyl Ester"
  | "Phenolic";

export type JobPriority = "Normal" | "High" | "RUSH";

export interface Job {
  id: string;
  clientName: string;
  projectName: string;
  date: string;
  estimatedHours: number | null;
  resinType: ResinType;
  status: JobStatus;
  priority: JobPriority;
  alert: string | null;
}
