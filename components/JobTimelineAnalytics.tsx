"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  FileEdit,
  Layers,
  PackageCheck,
  PenTool,
  Sparkles,
  Truck,
  Users,
  X,
} from "lucide-react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { useAnimatedNumber } from "@/components/analytics/useAnimatedNumber";
import {
  buildJobTimelineAnalytics,
  type JobTimelineAnalyticsData,
  type StageDetailInsight,
  type TimelineStageId,
} from "@/lib/jobTimelineAnalytics";
import type { Job } from "@/lib/types";

const ORANGE = "#F97316";

const STAGE_ICONS: Record<
  TimelineStageId,
  React.ComponentType<{ className?: string }>
> = {
  draft: FileEdit,
  design: PenTool,
  approval: ClipboardCheck,
  production: Layers,
  qc: Activity,
  dispatch: Truck,
  completed: PackageCheck,
};

type DetailKey =
  | { type: "stage"; stageId: TimelineStageId }
  | { type: "progress" }
  | { type: "eta" }
  | { type: "delays" }
  | { type: "efficiency" }
  | { type: "attention" }
  | { type: "health" };

interface JobTimelineAnalyticsProps {
  job: Job;
  drawingDoneCount?: number;
}

function safeId(jobId: string) {
  return jobId.replace(/[^a-zA-Z0-9]/g, "");
}

function MiniSparkline({
  data,
  gradientId,
}: {
  data: { v: number }[];
  gradientId: string;
}) {
  return (
    <div className="mt-2 h-8 w-full pointer-events-none">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={ORANGE} stopOpacity={0.28} />
              <stop offset="100%" stopColor={ORANGE} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="v"
            stroke={ORANGE}
            strokeWidth={1.5}
            fill={`url(#${gradientId})`}
            isAnimationActive
            animationDuration={800}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function AnalyticsMetricCard({
  label,
  displayValue,
  suffix,
  hint,
  sparkData,
  gradientId,
  delay,
  selected,
  onClick,
}: {
  label: string;
  displayValue: number;
  suffix: string;
  hint: string;
  sparkData: { v: number }[];
  gradientId: string;
  delay: number;
  selected?: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className={`flex min-h-[118px] w-full cursor-pointer flex-col rounded-xl border bg-white px-3.5 py-3 text-left shadow-sm transition-colors ${
        selected
          ? "border-orange-300 ring-2 ring-orange-200/60"
          : "border-[#E5E7EB] hover:border-orange-200 hover:shadow-md"
      }`}
    >
      <div className="flex items-start justify-between gap-1">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
          {label}
        </p>
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-orange-500 opacity-60" aria-hidden />
      </div>
      <p className="mt-1.5 font-mono text-[1.65rem] font-semibold leading-none tabular-nums text-[#111827]">
        {displayValue}
        <span className="text-base font-semibold text-orange-600">{suffix}</span>
      </p>
      <p className="mt-1 text-[11px] leading-snug text-slate-500">{hint}</p>
      <MiniSparkline data={sparkData} gradientId={gradientId} />
      <p className="mt-1.5 text-[10px] font-medium text-orange-600/80">Click for breakdown</p>
    </motion.button>
  );
}

function DetailPanel({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden"
    >
      <div className="rounded-xl border border-orange-200 bg-orange-50/40 px-4 py-3">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold text-[#111827]">{title}</p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[#E5E7EB] bg-white p-1 text-slate-500 hover:border-orange-200 hover:text-orange-700"
            aria-label="Close details"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-2">{children}</div>
      </div>
    </motion.div>
  );
}

function StageDetailContent({
  stage,
  detail,
}: {
  stage: JobTimelineAnalyticsData["stages"][number];
  detail: StageDetailInsight;
}) {
  return (
    <dl className="grid gap-2 text-sm sm:grid-cols-2">
      <div>
        <dt className="text-[10px] font-semibold uppercase text-slate-500">Status</dt>
        <dd className="font-medium text-orange-700">{detail.status}</dd>
      </div>
      <div>
        <dt className="text-[10px] font-semibold uppercase text-slate-500">Completion</dt>
        <dd className="font-mono font-medium text-[#111827]">{stage.completionPct}%</dd>
      </div>
      <div>
        <dt className="text-[10px] font-semibold uppercase text-slate-500">Start</dt>
        <dd className="text-slate-700">{detail.startDate}</dd>
      </div>
      <div>
        <dt className="text-[10px] font-semibold uppercase text-slate-500">End</dt>
        <dd className="text-slate-700">{detail.endDate}</dd>
      </div>
      <div>
        <dt className="text-[10px] font-semibold uppercase text-slate-500">Assigned team</dt>
        <dd className="text-slate-700">{detail.assignedTeam}</dd>
      </div>
      <div>
        <dt className="text-[10px] font-semibold uppercase text-slate-500">Dependency</dt>
        <dd className="text-slate-700">{detail.dependency}</dd>
      </div>
      <div className="sm:col-span-2">
        <dt className="text-[10px] font-semibold uppercase text-slate-500">Notes</dt>
        <dd className="mt-0.5 text-slate-700">{detail.notes}</dd>
      </div>
    </dl>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((item) => (
        <li
          key={item}
          className="flex gap-2 text-sm text-slate-700 before:mt-2 before:h-1 before:w-1 before:shrink-0 before:rounded-full before:bg-orange-500 before:content-['']"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

function renderDetailContent(
  key: DetailKey,
  data: JobTimelineAnalyticsData,
  job: Job,
  progressDisplay: number,
  etaDisplay: number,
  efficiencyDisplay: number
) {
  if (key.type === "stage") {
    const stage = data.stages.find((s) => s.id === key.stageId)!;
    return {
      title: `${stage.title} — stage details`,
      body: <StageDetailContent stage={stage} detail={data.stageDetails[key.stageId]} />,
    };
  }
  if (key.type === "health") {
    const s = data.smartSummary;
    return {
      title: "Pipeline health",
      body: (
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[10px] uppercase text-slate-500">Current stage</dt>
            <dd className="font-semibold">{s.currentStage}</dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase text-slate-500">Completion</dt>
            <dd className="font-mono font-semibold text-orange-600">{progressDisplay}%</dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase text-slate-500">Days remaining</dt>
            <dd className="font-mono">{s.daysRemaining}</dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase text-slate-500">Risk</dt>
            <dd className="font-semibold">{s.riskLevel}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-[10px] uppercase text-slate-500">Owner</dt>
            <dd>{s.owner}</dd>
          </div>
        </dl>
      ),
    };
  }
  if (key.type === "progress") {
    return {
      title: "Overall progress breakdown",
      body: (
        <BulletList
          items={[
            `Workflow gates cleared: ${data.activeIndex} of 6`,
            `Weighted completion: ${progressDisplay}%`,
            `Active gate: ${data.stages[data.activeIndex].title}`,
            job.status === "In Fabrication"
              ? "Production floor running at planned throughput"
              : "Awaiting next gate sign-off",
          ]}
        />
      ),
    };
  }
  if (key.type === "eta") {
    return {
      title: "Estimated completion forecast",
      body: (
        <BulletList
          items={[
            `Forecast delivery in ${etaDisplay} days`,
            job.dueDate ? `Factory due date: ${job.dueDate}` : "No due date set on job card",
            "Includes QC, dispatch, and customer handover buffers",
            data.delayedTasks > 0
              ? `${data.delayedTasks} open blocker(s) may extend forecast`
              : "No critical path delays flagged",
          ]}
        />
      ),
    };
  }
  if (key.type === "delays" || key.type === "attention") {
    return {
      title: "Critical attention items",
      body: <BulletList items={data.criticalAttentionItems} />,
    };
  }
  return {
    title: "Team efficiency insights",
    body: <BulletList items={data.efficiencyInsights} />,
  };
}

export function JobTimelineAnalytics({
  job,
  drawingDoneCount = 0,
}: JobTimelineAnalyticsProps) {
  const data = useMemo(
    () => buildJobTimelineAnalytics(job, drawingDoneCount),
    [job, drawingDoneCount]
  );
  const [selected, setSelected] = useState<DetailKey | null>(null);

  const progressDisplay = useAnimatedNumber(data.overallProgress, 700);
  const etaDisplay = useAnimatedNumber(data.estimatedCompletionDays, 700);
  const delaysDisplay = useAnimatedNumber(data.delayedTasks, 600);
  const efficiencyDisplay = useAnimatedNumber(data.teamEfficiency, 700);

  const lineFillPct = (data.activeIndex / 6) * 100;
  const gid = safeId(job.id);
  const activeTitle = data.stages[data.activeIndex].title;

  const toggle = (key: DetailKey) => {
    setSelected((prev) => {
      if (!prev) return key;
      if (prev.type !== key.type) return key;
      if (key.type === "stage" && prev.type === "stage") {
        return prev.stageId === key.stageId ? null : key;
      }
      return null;
    });
  };

  const isStageSelected = (id: TimelineStageId) =>
    selected?.type === "stage" && selected.stageId === id;

  const detailContent = selected
    ? renderDetailContent(selected, data, job, progressDisplay, etaDisplay, efficiencyDisplay)
    : null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="mt-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.05)] sm:p-6"
      aria-label="Job timeline analytics"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            <Sparkles className="h-3 w-3 text-orange-500" aria-hidden />
            Job timeline analytics
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#111827]">
            Fabrication workflow intelligence
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Live stage tracking · {job.id} · {activeTitle} active
          </p>
        </div>
        <button
          type="button"
          onClick={() => toggle({ type: "health" })}
          className={`shrink-0 cursor-pointer rounded-lg border px-3 py-2 text-center transition-colors ${
            selected?.type === "health"
              ? "border-orange-300 bg-orange-50 ring-2 ring-orange-200/50"
              : "border-[#E5E7EB] bg-[#FAFBFC] hover:border-orange-200 hover:bg-orange-50/50"
          }`}
          aria-expanded={selected?.type === "health"}
        >
          <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-slate-500">
            Pipeline health
          </p>
          <p className="mt-0.5 font-mono text-lg font-semibold leading-none text-orange-600">
            {progressDisplay}%
          </p>
        </button>
      </div>

      <p className="mt-3 text-[11px] text-slate-500">
        Click a stage, metric card, or status item below to view details.
      </p>

      <div className="mt-4 overflow-x-auto">
        <div className="relative mx-auto min-w-[700px] max-w-4xl px-4">
          <div className="absolute left-6 right-6 top-[1.35rem] h-px bg-[#E5E7EB]" />
          <motion.div
            className="absolute left-6 top-[1.35rem] h-px bg-orange-400"
            initial={{ width: 0 }}
            animate={{ width: `calc((100% - 3rem) * ${lineFillPct / 100})` }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          />

          <div className="relative flex justify-between">
            {data.stages.map((stage, index) => {
              const Icon = STAGE_ICONS[stage.id];
              const isActive = stage.state === "active";
              const isComplete = stage.state === "complete";
              const isUpcoming = stage.state === "upcoming";
              const stageSelected = isStageSelected(stage.id);

              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => toggle({ type: "stage", stageId: stage.id })}
                  className={`flex w-[13.5%] min-w-[76px] cursor-pointer flex-col items-center rounded-lg py-1 transition-colors hover:bg-orange-50/40 ${
                    stageSelected ? "bg-orange-50/70 ring-1 ring-orange-200" : ""
                  }`}
                  aria-pressed={stageSelected}
                  aria-label={`${stage.title}, ${stage.completionPct}% — view details`}
                >
                  <div className="relative flex h-[52px] w-[52px] items-center justify-center pointer-events-none">
                    {isActive && (
                      <>
                        <span
                          className="absolute inset-0 rounded-full bg-orange-400/15 blur-[2px]"
                          aria-hidden
                        />
                        <motion.span
                          className="absolute inset-0 rounded-full border border-orange-300/60"
                          animate={{ scale: [1, 1.08, 1], opacity: [0.7, 0.35, 0.7] }}
                          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                          aria-hidden
                        />
                        <span
                          className="absolute inset-[5px] rounded-full border border-orange-200/80"
                          aria-hidden
                        />
                      </>
                    )}

                    {isUpcoming ? (
                      <div className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#D1D5DB] bg-white">
                        <span className="absolute inset-[7px] rounded-full border border-[#E5E7EB]" />
                      </div>
                    ) : (
                      <div
                        className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full ${
                          isComplete
                            ? "bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-[0_0_14px_rgba(249,115,22,0.35)]"
                            : "bg-gradient-to-br from-orange-500 to-orange-600 text-white jta-node-breathe"
                        }`}
                      >
                        {isComplete ? (
                          <CheckCircle2 className="h-[18px] w-[18px]" />
                        ) : (
                          <Icon className="h-[18px] w-[18px]" />
                        )}
                      </div>
                    )}
                  </div>

                  <p
                    className={`mt-2.5 text-center text-[11px] font-semibold ${
                      isActive ? "text-orange-700" : isComplete ? "text-slate-700" : "text-slate-400"
                    }`}
                  >
                    {stage.title}
                  </p>
                  <p className="mt-0.5 text-center text-[10px] text-slate-500">
                    {stage.dateLabel}
                  </p>
                  <p className="text-center text-[10px] text-slate-400">
                    {stage.durationLabel}
                  </p>

                  <div className="mt-2 h-[3px] w-full max-w-[54px] overflow-hidden rounded-full bg-[#F1F5F9] pointer-events-none">
                    <div
                      className={`h-full rounded-full ${
                        isComplete || isActive ? "bg-orange-500" : "bg-transparent"
                      }`}
                      style={{ width: `${stage.completionPct}%` }}
                    />
                  </div>
                  <p
                    className={`mt-0.5 text-center font-mono text-[10px] ${
                      isActive ? "text-orange-600" : "text-slate-400"
                    }`}
                  >
                    {stage.completionPct}%
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {detailContent && (
          <div className="mt-4">
            <DetailPanel title={detailContent.title} onClose={() => setSelected(null)}>
              {detailContent.body}
            </DetailPanel>
          </div>
        )}
      </AnimatePresence>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <AnalyticsMetricCard
          label="Overall progress"
          displayValue={progressDisplay}
          suffix="%"
          hint="Weighted across all workflow gates"
          sparkData={data.sparklines.progress}
          gradientId={`prog-${gid}`}
          delay={0.2}
          selected={selected?.type === "progress"}
          onClick={() => toggle({ type: "progress" })}
        />
        <AnalyticsMetricCard
          label="Estimated completion"
          displayValue={etaDisplay}
          suffix=" days"
          hint="Forecast to delivery milestone"
          sparkData={data.sparklines.eta}
          gradientId={`eta-${gid}`}
          delay={0.26}
          selected={selected?.type === "eta"}
          onClick={() => toggle({ type: "eta" })}
        />
        <AnalyticsMetricCard
          label="Delayed tasks"
          displayValue={delaysDisplay}
          suffix=""
          hint="Open blockers on critical path"
          sparkData={data.sparklines.delays}
          gradientId={`del-${gid}`}
          delay={0.32}
          selected={selected?.type === "delays"}
          onClick={() => toggle({ type: "delays" })}
        />
        <AnalyticsMetricCard
          label="Team efficiency"
          displayValue={efficiencyDisplay}
          suffix="%"
          hint="Capacity vs. planned throughput"
          sparkData={data.sparklines.efficiency}
          gradientId={`eff-${gid}`}
          delay={0.38}
          selected={selected?.type === "efficiency"}
          onClick={() => toggle({ type: "efficiency" })}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#E5E7EB] pt-3 text-[11px]">
        <span className="inline-flex items-center gap-1.5 text-slate-500">
          <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
          Complete / active path
        </span>
        <span className="inline-flex items-center gap-1.5 text-slate-500">
          <span className="h-1.5 w-1.5 rounded-full bg-[#CBD5E1]" />
          Upcoming
        </span>
        <button
          type="button"
          onClick={() => toggle({ type: "attention" })}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-0.5 transition-colors hover:bg-orange-50 ${
            selected?.type === "attention" || selected?.type === "delays"
              ? "bg-orange-50 font-medium text-orange-800"
              : "text-slate-600"
          }`}
        >
          <AlertTriangle className="h-3 w-3 text-orange-500" aria-hidden />
          {data.delayedTasks} item{data.delayedTasks === 1 ? "" : "s"} need attention
        </button>
        <button
          type="button"
          onClick={() => toggle({ type: "efficiency" })}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-0.5 transition-colors hover:bg-orange-50 ${
            selected?.type === "efficiency"
              ? "bg-orange-50 font-medium text-orange-800"
              : "text-slate-600"
          }`}
        >
          <Users className="h-3 w-3 text-orange-500" aria-hidden />
          Efficiency index {efficiencyDisplay}%
        </button>
      </div>
    </motion.section>
  );
}
