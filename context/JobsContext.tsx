"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { jobs as seedJobs } from "@/lib/mockData";
import type { Job } from "@/lib/types";

const STORAGE_KEY = "bmsman-jobs-v1";

interface JobsContextValue {
  jobs: Job[];
  hydrated: boolean;
  getJobById: (id: string) => Job | undefined;
  updateJob: (job: Job) => void;
}

const JobsContext = createContext<JobsContextValue | null>(null);

export function JobsProvider({ children }: { children: React.ReactNode }) {
  const [jobs, setJobs] = useState<Job[]>(seedJobs);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Job>[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setJobs(
            parsed.map((stored) => {
              const seed = seedJobs.find((j) => j.id === stored.id);
              return seed ? { ...seed, ...stored, id: seed.id } : null;
            }).filter((j): j is Job => j != null)
          );
        }
      }
    } catch {
      /* use seed */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
    } catch {
      /* ignore quota */
    }
  }, [jobs, hydrated]);

  const getJobById = useCallback(
    (id: string) => jobs.find((j) => j.id === id),
    [jobs]
  );

  const updateJob = useCallback((job: Job) => {
    setJobs((prev) => prev.map((j) => (j.id === job.id ? job : j)));
  }, []);

  const value = useMemo(
    () => ({
      jobs,
      hydrated,
      getJobById,
      updateJob,
    }),
    [jobs, hydrated, getJobById, updateJob]
  );

  return (
    <JobsContext.Provider value={value}>{children}</JobsContext.Provider>
  );
}

export function useJobs() {
  const ctx = useContext(JobsContext);
  if (!ctx) {
    throw new Error("useJobs must be used within JobsProvider");
  }
  return ctx;
}
