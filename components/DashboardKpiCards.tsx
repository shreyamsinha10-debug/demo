import { Minus, TrendingUp } from "lucide-react";
import { useJobs } from "@/context/JobsContext";
import { getReadyToManufactureChartData } from "@/lib/mockData";
import { floorHealthSummary } from "@/lib/laborMock";

const cardBase =
  "group relative min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm transition-all duration-150 ease-in-out hover:border-slate-300 hover:shadow-md lg:overflow-visible lg:hover:z-10";

function KpiLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-base font-medium leading-tight text-slate-600">
      {children}
    </p>
  );
}

function KpiValue({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xl font-semibold leading-none tracking-tight text-slate-900 sm:text-2xl">
      {children}
    </p>
  );
}

function KpiInsight({
  defaultSub,
  insight,
  insightClassName = "border-violet-200 bg-violet-50 text-violet-900",
}: {
  defaultSub: string;
  insight: string;
  insightClassName?: string;
}) {
  return (
    <>
      <p className="mt-1 text-base leading-snug text-slate-600">{defaultSub}</p>
      <div
        className={`pointer-events-none absolute inset-x-2 bottom-2 z-20 hidden rounded-lg border px-2.5 py-2 text-base leading-snug shadow-md group-hover:block ${insightClassName}`}
        role="tooltip"
      >
        {insight}
      </div>
    </>
  );
}

export function DashboardKpiCards() {
  const { jobs } = useJobs();
  const readyData = getReadyToManufactureChartData(jobs);
  const readyCount =
    readyData.find((d) => d.name === "Yes")?.value ?? 0;
  const inFabrication = jobs.filter(
    (j) => j.status === "In Fabrication"
  ).length;
  const capacity = floorHealthSummary.capacityUtilization;

  return (
    <div className="grid w-full min-w-0 grid-cols-2 gap-2 pb-1 max-[420px]:grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:gap-2.5">
      <article className={`${cardBase} hover:border-slate-300`}>
        <KpiLabel>Active Programs</KpiLabel>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <KpiValue>{jobs.length}</KpiValue>
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-0.5">
            <TrendingUp
              className="h-3.5 w-3.5 shrink-0 text-emerald-600"
              aria-hidden
            />
            <span className="text-base font-medium text-emerald-700">
              +2 wk
            </span>
          </span>
        </div>
        <KpiInsight
          defaultSub="Composite jobs in queue"
          insight="Includes 2 VIP RUSH orders for Rio Tinto."
          insightClassName="border-emerald-200 bg-emerald-50 text-emerald-900"
        />
      </article>

      <article
        className={`${cardBase} hover:border-amber-300`}
        aria-label="Ready to manufacture — bottleneck status"
      >
        <KpiLabel>Ready to Manufacture</KpiLabel>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <KpiValue>{readyCount}</KpiValue>
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5">
            <Minus className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden />
            <span className="text-base font-medium text-slate-600">Steady</span>
          </span>
        </div>
        <KpiInsight
          defaultSub="Cleared for floor release"
          insight="💡 Optimal queue length. No immediate bottlenecks in lay-up stations."
          insightClassName="border-amber-200 bg-amber-50 text-amber-900"
        />
      </article>

      <article className={`${cardBase} hover:border-slate-300`}>
        <KpiLabel>Floor Utilization</KpiLabel>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <KpiValue>{capacity}%</KpiValue>
          <span className="inline-flex items-center gap-0.5 rounded-md bg-red-50 px-1.5 py-0.5 text-base font-medium text-red-600">
            <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden />
            +15% mo
          </span>
        </div>
        <div
          className="mt-1 h-1 w-full overflow-hidden rounded-full bg-slate-200"
          role="progressbar"
          aria-valuenow={capacity}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Floor capacity utilization"
        >
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-500"
            style={{ width: `${capacity}%` }}
          />
        </div>
        <KpiInsight
          defaultSub="High capacity today"
          insight="Nearing maximum safe capacity for current active shifts."
          insightClassName="border-red-200 bg-red-50 text-red-900"
        />
      </article>

      <article className={`${cardBase} hover:border-slate-300`}>
        <KpiLabel>In Fabrication</KpiLabel>
        <div className="mt-0.5 flex items-center gap-1.5">
          <KpiValue>{inFabrication}</KpiValue>
          <span
            className="relative flex h-2.5 w-2.5 shrink-0"
            aria-label="Live floor activity"
          >
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />
          </span>
        </div>
        <KpiInsight
          defaultSub="On the bay now"
          insight="Estimated completion of current bay jobs: 4:30 PM today."
          insightClassName="border-blue-200 bg-blue-50 text-blue-900"
        />
      </article>
    </div>
  );
}
