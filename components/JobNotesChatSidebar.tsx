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

const DEMO_PREVIEW = DEMO_DIRECTOR_CHAT.slice(0, 3);

function DemoChatBubble({ message }: { message: DemoChatMessage }) {
  const self = message.isSelf;

  return (
    <div className={`flex gap-1.5 ${self ? "flex-row-reverse" : ""}`}>
      <span
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${
          self
            ? "bg-orange-500 text-white"
            : "border border-slate-200 bg-white text-slate-600"
        }`}
        aria-hidden
      >
        {message.initials}
      </span>
      <div className={`min-w-0 max-w-[90%] ${self ? "text-right" : ""}`}>
        <p className="mb-0.5 text-[9px] font-semibold text-slate-600">
          {message.author}
          <span className="font-normal text-slate-400"> · {message.time}</span>
        </p>
        <p
          className={`inline-block rounded-xl px-2.5 py-1.5 text-left text-xs leading-snug ${
            self
              ? "rounded-br-sm bg-orange-500 text-white"
              : "rounded-bl-sm border border-slate-200/90 bg-white text-slate-800"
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
      className={`flex w-full flex-col overflow-hidden rounded-xl border border-orange-200/80 bg-white shadow-[0_6px_18px_rgba(249,115,22,0.08)] ${className}`}
      aria-label={`Notes and chat for job ${jobId}`}
    >
      <header className="shrink-0 border-b border-orange-100 bg-gradient-to-r from-orange-50 to-white px-3 py-2">
        <p className="flex items-center gap-2 text-sm font-semibold text-[#111827]">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-orange-500 text-white">
            <MessageSquare className="h-3.5 w-3.5" aria-hidden />
          </span>
          Notes / Chat
          <span className="text-[10px] font-medium text-orange-800/85">
            — Director channel
          </span>
        </p>
      </header>

      <div className="max-h-[200px] min-h-0 space-y-2 overflow-y-auto overscroll-contain px-3 py-2">
        <p className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wide text-orange-700">
          <Sparkles className="h-2.5 w-2.5 shrink-0" aria-hidden />
          Demo preview
        </p>

        <div className="space-y-2" aria-label="Sample director conversation">
          {DEMO_PREVIEW.map((message) => (
            <DemoChatBubble key={message.id} message={message} />
          ))}
        </div>

        <div className="flex items-center gap-2 py-0.5">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
            Activity
          </span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <article className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700">
          <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-500">
            System
          </p>
          <p className="mt-0.5 leading-snug text-slate-800">{systemNote}</p>
        </article>

        {notes.length === 0 ? (
          <p className="rounded-md border border-dashed border-slate-200 bg-slate-50/80 px-2 py-2 text-center text-[11px] text-slate-500">
            No live notes yet.
          </p>
        ) : (
          notes.map((n, i) => (
            <p
              key={`${i}-${n.slice(0, 24)}`}
              className="rounded-md border border-orange-100/80 bg-orange-50/40 px-2.5 py-1.5 text-xs leading-snug text-slate-800"
            >
              {n}
            </p>
          ))
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="shrink-0 border-t border-orange-100 bg-orange-50/30 p-2.5"
      >
        <label htmlFor={`job-note-${jobId}`} className="sr-only">
          Add a note for the team
        </label>
        <textarea
          id={`job-note-${jobId}`}
          value={noteDraft}
          onChange={(e) => onNoteDraftChange(e.target.value)}
          placeholder="Message directors & team…"
          rows={2}
          className="w-full resize-none rounded-md border border-orange-200/80 bg-white px-2.5 py-2 text-xs text-[#111827] outline-none placeholder:text-slate-400 focus:border-orange-400 focus:ring-1 focus:ring-orange-200/50"
        />
        <button
          type="submit"
          disabled={!noteDraft.trim()}
          className="mt-1.5 inline-flex w-full min-h-[32px] items-center justify-center gap-1.5 rounded-md bg-orange-500 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5 shrink-0" aria-hidden />
          Post note
        </button>
      </form>
    </aside>
  );
}
