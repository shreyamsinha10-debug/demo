import { Suspense } from "react";
import { JobCard } from "@/components/JobCard";

interface JobDetailPageProps {
  params: Promise<{ id: string }>;
}

function JobCardLoading() {
  return (
    <main className="flex min-h-[40vh] items-center justify-center bg-slate-50">
      <p className="text-base text-slate-600">Loading job…</p>
    </main>
  );
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { id } = await params;
  return (
    <Suspense fallback={<JobCardLoading />}>
      <JobCard jobId={decodeURIComponent(id)} />
    </Suspense>
  );
}
