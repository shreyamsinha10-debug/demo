"use client";

import { useCallback } from "react";
import { MessageSquare, Send, Sparkles } from "lucide-react";
import { DEMO_DIRECTOR_CHAT, type DemoChatMessage } from "@/lib/jobNotesChatDemo";

interface JobNotesChatSidebarProps {
  jobId: string;
  systemNote: string;
  notes: string[];
  noteDraft: string;
  onNoteDraftChange: (value: string) => void;
  onPostNote: () => void;
  className?: string;
}

function DemoChatBubble({ message }: { message: DemoChatMessage }) {
  const self = message.isSelf;

  return (
    <div className={`flex gap-2 ${self ? "flex-row-reverse" : ""}`}>
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
          self
            ? "bg-orange-500 text-white"
            : "border border-slate-200 bg-white text-slate-600"
        }`}
        aria-hidden
      >
        {message.initials}
      </span>
      <div className={`min-w-0 max-w-[92%] ${self ? "text-right" : ""}`}>
        <p className="mb-0.5 text-[10px] font-semibold text-slate-600">
          {message.author}
          <span className="font-normal text-slate-400"> · {message.time}</span>
        </p>
        <p
          className={`inline-block rounded-2xl px-3 py-2 text-left text-[13px] leading-snug ${
            self
              ? "rounded-br-md bg-orange-500 text-white"
              : "rounded-bl-md border border-slate-200/90 bg-white text-slate-800 shadow-sm"
          }`}
        >
          {message.body}
        </p>
      </div>
    </div>
  );
}

export function JobNotesChatSidebar({
  jobId,
  systemNote,
  notes,
  noteDraft,
  onNoteDraftChange,
  onPostNote,
  className = "",
}: JobNotesChatSidebarProps) {
  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      onPostNote();
    },
    [onPostNote]
  );

  return (
    <aside
      className={`flex w-full min-h-0 flex-col overflow-hidden rounded-2xl border border-orange-200/80 bg-white shadow-[0_10px_28px_rgba(249,115,22,0.12)] xl:w-[17.5rem] xl:shrink-0 ${className}`}
      aria-label={`Notes and chat for job ${jobId}`}
    >
      <header className="shrink-0 border-b border-orange-100 bg-gradient-to-r from-orange-50 to-white px-3.5 py-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-[#111827]">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 text-white shadow-sm">
            <MessageSquare className="h-4 w-4" aria-hidden />
          </span>
          Notes / Chat
        </p>
        <p className="mt-1 pl-10 text-[11px] font-medium leading-snug text-orange-800/90">
          Director channel for this job — keep all team updates here.
        </p>
      </header>

      <div className="flex min-h-[min(72vh,640px)] flex-1 flex-col overflow-hidden sm:min-h-[min(78vh,720px)] xl:min-h-0">
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 py-3">
          <div className="rounded-lg border border-dashed border-orange-200/90 bg-orange-50/50 px-2.5 py-2">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-orange-700">
              <Sparkles className="h-3 w-3 shrink-0" aria-hidden />
              Demo — director chat preview
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-orange-900/80">
              Sample thread showing how directors will coordinate on this job.
            </p>
          </div>

          <div className="space-y-3" aria-label="Sample director conversation">
            {DEMO_DIRECTOR_CHAT.map((message) => (
              <DemoChatBubble key={message.id} message={message} />
            ))}
          </div>

          <div className="flex items-center gap-2 py-1">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Job activity
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <article className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              System
            </p>
            <p className="mt-1 leading-snug text-slate-800">{systemNote}</p>
          </article>

          {notes.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/80 px-3 py-3 text-center text-[13px] text-slate-500">
              No live notes yet — post below to add to this job.
            </p>
          ) : (
            notes.map((n, i) => (
              <p
                key={`${i}-${n.slice(0, 24)}`}
                className="rounded-lg border border-orange-100/80 bg-orange-50/40 px-3 py-2.5 text-sm leading-snug text-slate-800"
              >
                {n}
              </p>
            ))
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="shrink-0 border-t border-orange-100 bg-orange-50/30 p-3"
        >
          <label htmlFor={`job-note-${jobId}`} className="sr-only">
            Add a note for the team
          </label>
          <textarea
            id={`job-note-${jobId}`}
            value={noteDraft}
            onChange={(e) => onNoteDraftChange(e.target.value)}
            placeholder="Message directors & team…"
            rows={3}
            className="w-full resize-none rounded-lg border border-orange-200/80 bg-white px-3 py-2.5 text-sm text-[#111827] shadow-sm outline-none placeholder:text-slate-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-200/50"
          />
          <button
            type="submit"
            disabled={!noteDraft.trim()}
            className="mt-2 inline-flex w-full min-h-[40px] items-center justify-center gap-2 rounded-lg bg-orange-500 px-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-4 w-4 shrink-0" aria-hidden />
            Post note
          </button>
        </form>
      </div>
    </aside>
  );
}
