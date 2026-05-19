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
      <main className="app-mesh-bg relative flex min-h-0 flex-1 flex-col overflow-x-hidden lg:h-[calc(100dvh-4.25rem)] lg:max-h-[calc(100dvh-4.25rem)] lg:overflow-hidden">
        <div
          className="app-mesh-pattern pointer-events-none absolute inset-0 opacity-[0.4]"
          aria-hidden
        />

        <div className="relative mx-auto flex h-full w-full max-w-7xl min-h-0 flex-1 flex-col px-4 py-2 sm:px-6 lg:px-8 lg:py-3">
          <header className="mb-2 shrink-0 text-center">
            <p className="text-base font-medium uppercase tracking-widest text-blue-600">
              Operations Command
            </p>
            <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-slate-900 sm:text-[1.75rem]">
              Fabrication Control Center
            </h1>
            <p
              className={`mx-auto mt-1 max-w-2xl text-base leading-snug text-slate-600 ${
                isManager ? "hidden sm:block lg:hidden" : "hidden sm:block"
              }`}
            >
              Real-time visibility across manufacturing, scheduling, and
              factory-floor execution.
            </p>
          </header>

          {isManager && (
            <div className="mb-2 shrink-0">
              <DashboardKpiCards />
            </div>
          )}

          <div
            className={`grid min-h-0 flex-1 gap-2 lg:gap-3 ${
              isManager
                ? "grid-cols-1 lg:grid-cols-2 lg:grid-rows-1"
                : "mx-auto w-full max-w-xl grid-cols-1"
            }`}
          >
            <section
              className="flex min-h-0 flex-col gap-1.5 overflow-hidden"
              aria-label="Ready to manufacture overview"
            >
              <ReadyToManufacturePieChart jobs={jobs} compact />
              <div className="flex shrink-0 justify-center">
                <Link
                  href="/jobs"
                  className="inline-flex w-auto items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-base font-semibold text-white shadow-md transition-colors duration-150 hover:bg-blue-700"
                >
                  <Layers className="h-4 w-4 shrink-0" aria-hidden />
                  {isManager ? "View Fabrication Jobs" : "My Assigned Work"}
                </Link>
              </div>
            </section>

            {isManager && (
              <FactoryCommandPanel
                onOpenWhiteboard={() => openDrawer(false)}
                onOpenRebalance={() => openDrawer(true)}
              />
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
