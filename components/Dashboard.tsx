"use client";

import { useState } from "react";
import Link from "next/link";
import { Layers } from "lucide-react";
import { DashboardKpiCards } from "@/components/DashboardKpiCards";
import { FactoryCommandPanel } from "@/components/FactoryCommandPanel";
import { LaborCommandCenterDrawer } from "@/components/LaborCommandCenterDrawer";
import { ReadyToManufacturePieChart } from "@/components/ReadyToManufacturePieChart";
import { useJobs } from "@/context/JobsContext";
import { usePersona } from "@/context/PersonaContext";

export function Dashboard() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerRebalanceFocus, setDrawerRebalanceFocus] = useState(false);
  const { isManager } = usePersona();
  const { jobs } = useJobs();

  const openDrawer = (rebalance = false) => {
    setDrawerRebalanceFocus(rebalance);
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setDrawerRebalanceFocus(false);
  };

  return (
    <>
      <main className="app-mesh-bg relative flex flex-1 flex-col overflow-x-hidden max-lg:overflow-y-visible lg:h-[calc(100dvh-4.25rem)] lg:max-h-[calc(100dvh-4.25rem)] lg:min-h-0 lg:overflow-hidden">
        <div
          className="app-mesh-pattern pointer-events-none absolute inset-0 opacity-[0.4]"
          aria-hidden
        />

        <div className="relative mx-auto flex w-full min-w-0 max-w-7xl flex-col px-4 py-3 sm:px-6 sm:py-4 lg:h-full lg:min-h-0 lg:flex-1 lg:px-8 lg:py-3">
          <header className="mb-3 shrink-0 text-center lg:mb-2">
            <p className="text-sm font-medium uppercase tracking-widest text-blue-600 sm:text-base">
              Operations Command
            </p>
            <h1 className="mt-0.5 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl lg:text-[1.75rem]">
              Fabrication Control Center
            </h1>
            <p className="mx-auto mt-1 max-w-2xl text-sm leading-snug text-slate-600 sm:text-base">
              Real-time visibility across manufacturing, scheduling, and factory-floor
              execution.
            </p>
          </header>

          {isManager && (
            <div className="mb-3 shrink-0 lg:mb-2">
              <DashboardKpiCards />
            </div>
          )}

          <div
            className={`grid w-full min-w-0 gap-3 ${
              isManager
                ? "max-lg:auto-rows-auto lg:min-h-0 lg:flex-1 lg:grid-cols-2 lg:grid-rows-1 lg:gap-3"
                : "mx-auto w-full max-w-xl"
            }`}
          >
            <section
              className="flex w-full min-w-0 flex-col gap-2 max-lg:flex-none lg:min-h-0 lg:flex-1 lg:gap-1.5 lg:overflow-hidden"
              aria-label="Ready to manufacture overview"
            >
              <ReadyToManufacturePieChart jobs={jobs} compact />
              <div className="w-full min-w-0 shrink-0 pb-1 lg:pb-0">
                <Link
                  href="/jobs"
                  className="flex w-full min-w-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-colors duration-150 hover:bg-blue-700 sm:px-5 sm:text-base"
                >
                  <Layers className="h-4 w-4 shrink-0" aria-hidden />
                  {isManager ? "View Fabrication Jobs" : "My Assigned Work"}
                </Link>
              </div>
            </section>

            {isManager && (
              <section className="w-full min-w-0 max-w-full max-lg:flex-none lg:min-h-0 lg:flex lg:flex-col lg:overflow-hidden">
                <FactoryCommandPanel
                  compact
                  onOpenWhiteboard={() => openDrawer(false)}
                  onOpenRebalance={() => openDrawer(true)}
                />
              </section>
            )}
          </div>
        </div>
      </main>

      {isManager && (
        <LaborCommandCenterDrawer
          open={drawerOpen}
          onClose={closeDrawer}
          focusRebalance={drawerRebalanceFocus}
        />
      )}
    </>
  );
}
