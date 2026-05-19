"use client";

import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Job } from "@/lib/types";

const STATUS_COLORS: Record<string, string> = {
  "Awaiting Manager Approval": "#7c3aed",
  "Ready to Manufacture": "#2563eb",
  "In Fabrication": "#0891b2",
};

const STATUS_SHORT: Record<string, string> = {
  "Awaiting Manager Approval": "Awaiting Approval",
  "Ready to Manufacture": "Ready",
  "In Fabrication": "In Fabrication",
};

function buildChartData(jobs: Job[]) {
  const counts: Record<string, number> = {};
  for (const job of jobs) {
    counts[job.status] = (counts[job.status] ?? 0) + 1;
  }
  return Object.entries(counts).map(([status, count]) => ({
    status,
    shortLabel: STATUS_SHORT[status] ?? status,
    count,
    fill: STATUS_COLORS[status] ?? "#64748b",
  }));
}

export function JobsChart({ jobs }: { jobs: Job[] }) {
  const data = buildChartData(jobs);

  return (
    <div className="app-card">
      <h2 className="text-xl font-semibold tracking-tight text-slate-900">
        Fabrication Pipeline
      </h2>
      <p className="mb-8 mt-1 text-base text-slate-600">
        Active composite jobs by production stage
      </p>
      <div className="h-80 w-full sm:h-96">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, left: 0, bottom: 8 }}
            barCategoryGap="28%"
          >
            <XAxis
              dataKey="shortLabel"
              tick={{ fill: "#475569", fontSize: 14, fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
              interval={0}
              height={40}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: "#64748b", fontSize: 14, fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
              width={36}
            />
            <Tooltip
              cursor={{ fill: "rgba(37, 99, 235, 0.06)" }}
              contentStyle={{
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "12px",
                fontSize: "16px",
                fontWeight: 500,
                color: "#0f172a",
                boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
              }}
              formatter={(value: number) => [
                `${value} job${value !== 1 ? "s" : ""}`,
                "Count",
              ]}
              labelFormatter={(_, payload) =>
                (payload?.[0]?.payload as { status?: string })?.status ?? ""
              }
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={48}>
              {data.map((entry) => (
                <Cell key={entry.status} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
