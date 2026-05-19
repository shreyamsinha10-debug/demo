import { notFound } from "next/navigation";
import { JobCard } from "@/components/JobCard";
import { getJobById } from "@/lib/mockData";

interface JobDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { id } = await params;
  const job = getJobById(decodeURIComponent(id));

  if (!job) {
    notFound();
  }

  return <JobCard initialJob={job} />;
}
