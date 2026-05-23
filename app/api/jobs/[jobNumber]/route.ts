import { NextResponse } from "next/server";
import {
  getJobByNumberFromDb,
  updateJobInDb,
} from "@/lib/supabase/jobs-repository";
import type { Job } from "@/lib/types";

interface RouteParams {
  params: Promise<{ jobNumber: string }>;
}

export async function GET(_request: Request, { params }: RouteParams) {
  const { jobNumber } = await params;
  const id = decodeURIComponent(jobNumber);

  try {
    const job = await getJobByNumberFromDb(id);
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }
    return NextResponse.json({ job });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load job";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const { jobNumber } = await params;
  const id = decodeURIComponent(jobNumber);

  let body: Job;
  try {
    body = (await request.json()) as Job;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (body.id !== id) {
    return NextResponse.json({ error: "Job id mismatch" }, { status: 400 });
  }

  try {
    const job = await updateJobInDb(body);
    return NextResponse.json({ job });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update job";
    console.error("[api/jobs] PATCH", id, message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
