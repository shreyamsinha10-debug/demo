import { CheckCircle, Clock, Zap } from "lucide-react";

interface AuditEntry {
  id: string;
  icon: "clock" | "ai" | "check";
  title: string;
  timestamp: string;
}

const DEFAULT_ENTRIES: AuditEntry[] = [
  {
    id: "1",
    icon: "clock",
    title: "System: Received quote via secure webhook",
    timestamp: "Today, 08:00 AM",
  },
  {
    id: "2",
    icon: "ai",
    title: "AI Copilot: Generated material estimates",
    timestamp: "Today, 08:05 AM",
  },
  {
    id: "3",
    icon: "check",
    title: "John Doe (Manager): Approved for fabrication",
    timestamp: "Today, 09:15 AM",
  },
];

function AuditIcon({ type }: { type: AuditEntry["icon"] }) {
  const className = "h-5 w-5 shrink-0";
  switch (type) {
    case "ai":
      return <Zap className={`${className} text-violet-600`} aria-hidden />;
    case "check":
      return (
        <CheckCircle className={`${className} text-blue-600`} aria-hidden />
      );
    default:
      return <Clock className={`${className} text-slate-500`} aria-hidden />;
  }
}

export function ActivityAuditTrail({
  entries = DEFAULT_ENTRIES,
}: {
  entries?: AuditEntry[];
}) {
  return (
    <section className="no-print rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-lg font-semibold tracking-tight text-slate-900">
        Activity Audit Trail
      </h2>
      <p className="mt-1 text-base text-slate-600">
        Immutable log of system and user actions for this job
      </p>
      <ol className="mt-6 space-y-0">
        {entries.map((entry, index) => (
          <li key={entry.id} className="relative flex gap-4 pb-8 last:pb-0">
            {index < entries.length - 1 && (
              <span
                className="absolute top-10 left-[11px] h-[calc(100%-12px)] w-px bg-slate-200"
                aria-hidden
              />
            )}
            <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white">
              <AuditIcon type={entry.icon} />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-base font-medium text-slate-900">
                {entry.title}
              </p>
              <p className="mt-1 text-base text-slate-600">{entry.timestamp}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
