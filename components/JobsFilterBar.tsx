"use client";

import { useMemo, useState } from "react";
import { Mic, Search, Sparkles } from "lucide-react";
import {
  describeParsedQuery,
  parseNaturalLanguageQuery,
} from "@/lib/aiMock";
import { resinTypes } from "@/lib/mockData";
import type { ResinType } from "@/lib/types";

interface JobsFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  resinFilter: ResinType | "All";
  onResinChange: (value: ResinType | "All") => void;
}

export function JobsFilterBar({
  searchQuery,
  onSearchChange,
  resinFilter,
  onResinChange,
}: JobsFilterBarProps) {
  const [isListening, setIsListening] = useState(false);

  const parsed = useMemo(
    () => parseNaturalLanguageQuery(searchQuery),
    [searchQuery]
  );
  const aiSummary = describeParsedQuery(parsed);

  const handleMicClick = () => {
    setIsListening(true);
    onSearchChange("Show me all pending jobs for Water Corp");
    window.setTimeout(() => setIsListening(false), 1800);
  };

  const handleClearAi = () => {
    onSearchChange("");
  };

  return (
    <div className="app-card flex flex-col gap-5 sm:flex-row sm:items-end">
      <label className="flex-1">
        <span className="mb-2 block text-base font-semibold tracking-tight text-slate-900">
          Smart Search
          <span className="ml-2 font-medium text-violet-700">· AI enabled</span>
        </span>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-500"
            aria-hidden
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder='Try: "pending jobs for Water Corp" or "RUSH programs"'
            className={`w-full min-h-[52px] rounded-xl border border-slate-200 bg-white py-3 pr-14 pl-12 text-base text-slate-900 placeholder:text-slate-500 transition-all duration-150 ease-in-out focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
              isListening ? "border-violet-400 ring-violet-400/20" : ""
            }`}
          />
          <button
            type="button"
            onClick={handleMicClick}
            disabled={isListening}
            className={`absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg border transition-all duration-150 ease-in-out ${
              isListening
                ? "border-violet-300 bg-violet-100 text-violet-700"
                : "border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-100"
            }`}
            aria-label="Voice search demo: Water Corp pending jobs"
            title="Voice search (demo)"
          >
            <Mic
              className={`h-5 w-5 ${isListening ? "animate-pulse" : ""}`}
              aria-hidden
            />
          </button>
        </div>
        {isListening && (
          <p className="mt-2 text-base font-medium text-violet-700" role="status">
            Listening… applying: pending jobs for Water Corp
          </p>
        )}
        {!isListening && aiSummary && (
          <div
            className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2"
            role="status"
          >
            <p className="flex items-center gap-2 text-base font-medium text-violet-900">
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden />
              {aiSummary}
            </p>
            <button
              type="button"
              onClick={handleClearAi}
              className="text-base font-semibold text-violet-700 underline-offset-2 hover:underline"
            >
              Clear
            </button>
          </div>
        )}
        {!isListening && !aiSummary && searchQuery.trim() && (
          <p className="mt-2 text-base text-slate-600">
            Matching job ID, client, project name, or resin type.
          </p>
        )}
      </label>
      <label className="sm:w-72">
        <span className="mb-2 block text-base font-semibold tracking-tight text-slate-900">
          Filter by Resin Type
        </span>
        <select
          value={resinFilter}
          onChange={(e) => onResinChange(e.target.value as ResinType | "All")}
          className="w-full min-h-[52px] rounded-xl border border-slate-200 bg-white px-4 text-base font-medium text-slate-900 transition-all duration-150 ease-in-out focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          <option value="All">All resin types</option>
          {resinTypes.map((resin) => (
            <option key={resin} value={resin}>
              {resin}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
