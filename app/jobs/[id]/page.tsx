import { JobCard } from "@/components/JobCard";

interface JobDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { id } = await params;
  return <JobCard jobId={decodeURIComponent(id)} />;
}
