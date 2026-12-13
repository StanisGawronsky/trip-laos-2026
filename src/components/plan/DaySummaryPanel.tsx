import { useState } from "react";

interface Props {
  summary: string;
}

/** Logistyka dnia — bez powielania listy atrakcji z kart poniżej. */
export function DaySummaryPanel({ summary }: Props) {
  const [open, setOpen] = useState(true);
  if (!summary.trim()) return null;

  return (
    <div className="mb-3 rounded-lg bg-white border border-gray-200 shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-sm font-semibold text-ocean hover:bg-sand-dark/50"
      >
        <span>Logistyka dnia</span>
        <span aria-hidden className="text-gray-400">
          {open ? "−" : "+"}
        </span>
      </button>
      {open ? (
        <p className="px-3 pb-3 pt-0 text-sm text-gray-700 leading-relaxed border-t border-gray-100">
          {summary}
        </p>
      ) : null}
    </div>
  );
}
