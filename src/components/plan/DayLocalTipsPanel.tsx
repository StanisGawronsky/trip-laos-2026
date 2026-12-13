import { useState } from "react";

interface Props {
  tips: string;
}

/** Co robić w miejscu — bez powielania kart planu. */
export function DayLocalTipsPanel({ tips }: Props) {
  const [open, setOpen] = useState(true);
  if (!tips.trim()) return null;

  return (
    <div className="mb-3 rounded-lg bg-sand-dark/60 border border-amber-200/80 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-sm font-semibold text-amber-900 hover:bg-sand-dark"
      >
        <span>Co robić</span>
        <span aria-hidden className="text-gray-500">
          {open ? "−" : "+"}
        </span>
      </button>
      {open ? (
        <p className="px-3 pb-3 pt-0 text-sm text-gray-700 leading-relaxed border-t border-amber-200/50">
          {tips}
        </p>
      ) : null}
    </div>
  );
}
