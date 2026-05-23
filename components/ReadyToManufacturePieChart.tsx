"use client";

import { useMemo, useState } from "react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Sector,
  Tooltip,
} from "recharts";
import type { PieSectorDataItem } from "recharts/types/polar/Pie";
import { getReadyToManufactureChartData } from "@/lib/mockData";
import type { Job } from "@/lib/types";

const CHART_COLORS = {
  Yes: "#2563eb",
  No: "#cbd5e1",
};

interface ReadyToManufacturePieChartProps {
  jobs: Job[];
  compact?: boolean;
}

function ActiveSlice(props: PieSectorDataItem) {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
  return (
    <Sector
      cx={cx}
      cy={cy}
      innerRadius={innerRadius}
      outerRadius={(outerRadius ?? 0) + 8}
      startAngle={startAngle}
      endAngle={endAngle}
      fill={fill}
    />
  );
}

export function ReadyToManufacturePieChart({
  jobs,
  compact = false,
}: ReadyToManufacturePieChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined);

  const data = useMemo(
    () =>
      getReadyToManufactureChartData(jobs).map((d) => ({
        ...d,
        fill: CHART_COLORS[d.name as keyof typeof CHART_COLORS] ?? "#94a3b8",
      })),
    [jobs]
  );

  const total = data.reduce((sum, d) => sum + d.value, 0);
  const yesCount = data.find((d) => d.name === "Yes")?.value ?? 0;
  const readyPct = total > 0 ? Math.round((yesCount / total) * 100) : 0;

  const centerValue =
    activeIndex !== undefined ? data[activeIndex].value : yesCount;
  const centerLabel =
    activeIndex !== undefined
      ? data[activeIndex].name === "Yes"
        ? "Ready"
        : "Not ready"
      : `${readyPct}% ready`;

  if (compact) {
    return (
      <div className="flex w-full min-w-0 max-w-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white p-3 shadow-sm max-lg:flex-none lg:min-h-0 lg:flex-1">
        <h2 className="shrink-0 text-center text-lg font-semibold leading-tight tracking-tight text-slate-900 lg:text-left">
          Ready to Manufacture
        </h2>

        <div className="mt-1 flex w-full min-w-0 flex-col items-center justify-center gap-2 max-lg:flex-none lg:min-h-0 lg:flex-1">
          <div className="relative flex w-full min-w-0 min-h-[180px] flex-none items-center justify-center sm:min-h-[200px] lg:min-h-0 lg:flex-1">
            <div className="relative aspect-square h-full w-full max-h-[200px] max-w-full sm:max-h-[240px] lg:max-h-[min(100%,clamp(200px,38vh,280px))] lg:max-w-[min(100%,clamp(200px,38vh,280px))]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius="50%"
                  outerRadius="82%"
                  paddingAngle={3}
                  dataKey="value"
                  nameKey="name"
                  stroke="#fff"
                  strokeWidth={2}
                  activeIndex={activeIndex}
                  activeShape={ActiveSlice}
                  onMouseEnter={(_, index) => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(undefined)}
                >
                  {data.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={entry.fill}
                      opacity={
                        activeIndex === undefined || activeIndex === index
                          ? 1
                          : 0.4
                      }
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
              role="status"
              aria-live="polite"
            >
              <span className="text-4xl font-bold tabular-nums text-slate-900 sm:text-5xl">
                {centerValue}
              </span>
              <span className="mt-0.5 max-w-[8rem] text-center text-sm font-medium leading-tight text-slate-600">
                {centerLabel}
              </span>
              {activeIndex !== undefined && (
                <span className="mt-1 text-xs font-medium text-slate-500">
                  {total > 0
                    ? `${Math.round((data[activeIndex].value / total) * 100)}% of queue`
                    : ""}
                </span>
              )}
            </div>
            </div>
          </div>

          <div className="grid w-full min-w-0 max-w-full shrink-0 grid-cols-2 gap-2 px-0">
            {data.map((entry, index) => {
              const pct =
                total > 0 ? Math.round((entry.value / total) * 100) : 0;
              const label = entry.name === "Yes" ? "Ready" : "Not ready";
              return (
                <button
                  key={entry.name}
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(undefined)}
                  onFocus={() => setActiveIndex(index)}
                  onBlur={() => setActiveIndex(undefined)}
                  className={`flex h-[5.25rem] w-full flex-col items-center justify-center gap-0.5 rounded-lg border px-2 py-2 text-center transition-colors ${
                    activeIndex === index
                      ? "border-blue-300 bg-blue-50"
                      : "border-slate-200 bg-slate-50 hover:border-slate-300"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: entry.fill }}
                    aria-hidden
                  />
                  <span className="text-lg font-bold leading-none text-slate-900">
                    {entry.value}
                  </span>
                  <span className="text-sm font-medium leading-tight text-slate-700">
                    {label}
                  </span>
                  <span className="text-sm leading-tight text-slate-500">
                    {pct}%
                  </span>
                </button>
              );
            })}
          </div>

          <p className="shrink-0 text-center text-base text-slate-600">
            {total} programs in queue
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-card flex h-full min-w-0 flex-col overflow-hidden">
      <h2 className="text-xl font-semibold tracking-tight text-slate-900">
        Ready to Manufacture
      </h2>
      <p className="mt-0.5 text-base text-slate-600">
        Yes / No - current production queue
      </p>
      <div className="mt-6 min-h-[280px] w-full min-w-0 flex-1 sm:min-h-[320px]">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={76}
              outerRadius={112}
              paddingAngle={2}
              dataKey="value"
              nameKey="name"
              stroke="transparent"
              activeIndex={activeIndex}
              activeShape={ActiveSlice}
              onMouseEnter={(_, index) => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(undefined)}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "12px",
                fontSize: "16px",
                fontWeight: 500,
                color: "#0f172a",
              }}
              formatter={(value: number, name: string) => [
                `${value} job${value !== 1 ? "s" : ""}`,
                name,
              ]}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}




