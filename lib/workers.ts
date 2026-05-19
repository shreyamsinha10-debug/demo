import { floorWorkers } from "@/lib/laborMock";

export const DEMO_WORKER_ID = "w1";

export function getAssignableWorkers() {
  return floorWorkers.filter((w) => !w.absent);
}

export function getWorkerById(id: string | null | undefined) {
  if (!id) return undefined;
  return floorWorkers.find((w) => w.id === id);
}

export function getWorkerDisplayName(id: string | null | undefined): string {
  return getWorkerById(id)?.name ?? "Unassigned";
}
