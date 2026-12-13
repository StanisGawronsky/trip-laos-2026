import { useState } from "react";
import { addCustomItem, removeCustomItem, toggleItem, useChecklist } from "../../utils/checklist";

export function ChecklistSection({ planId }: { planId: string }) {
  const { groups, checked, done, total } = useChecklist(planId);
  const [draft, setDraft] = useState("");
  const [hideDone, setHideDone] = useState(false);
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <section>
      <div className="flex items-end justify-between mb-2">
        <h2 className="text-[11px] font-bold uppercase tracking-wide text-gray-500">Do załatwienia</h2>
        <span className="text-xs font-bold text-ocean">
          {done}/{total}
        </span>
      </div>
      <div className="h-2 rounded-full bg-gray-200 overflow-hidden mb-2">
        <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
      </div>
      <label className="flex items-center gap-2 text-xs text-gray-500 mb-3">
        <input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} className="accent-ocean" />
        Ukryj załatwione
      </label>

      <div className="space-y-3">
        {groups.map((g) => {
          const items = hideDone ? g.items.filter((i) => !checked[i.id]) : g.items;
          if (!items.length) return null;
          const groupDone = g.items.filter((i) => checked[i.id]).length;
          return (
            <div key={g.title}>
              <p className="text-xs font-bold text-gray-800 mb-1">
                {g.title} <span className="font-semibold text-gray-400">· {groupDone}/{g.items.length}</span>
              </p>
              <ul className="rounded-xl bg-white border border-gray-200 divide-y divide-gray-100 overflow-hidden">
                {items.map((item) => {
                  const isDone = !!checked[item.id];
                  return (
                    <li key={item.id} className="flex items-start gap-3 px-3 py-2.5">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isDone}
                        onClick={() => toggleItem(item.id)}
                        className={`mt-0.5 w-6 h-6 shrink-0 rounded-md border-2 flex items-center justify-center text-sm font-bold ${
                          isDone ? "bg-emerald-500 border-emerald-500 text-white" : "border-gray-300 bg-white"
                        }`}
                      >
                        {isDone ? "✓" : ""}
                      </button>
                      <button type="button" onClick={() => toggleItem(item.id)} className="min-w-0 flex-1 text-left">
                        <span className={`block text-sm leading-snug ${isDone ? "line-through text-gray-400" : "text-gray-900"}`}>
                          {item.text}
                        </span>
                        {item.due && !isDone ? (
                          <span className="inline-block mt-1 rounded-full bg-rose-50 text-rose-700 text-[10px] font-bold px-2 py-0.5">
                            {item.due}
                          </span>
                        ) : null}
                        {item.note && !isDone ? <span className="block text-xs text-gray-500 mt-1">{item.note}</span> : null}
                      </button>
                      {item.custom ? (
                        <button
                          type="button"
                          onClick={() => removeCustomItem(item.id)}
                          className="shrink-0 text-gray-300 hover:text-rose-500 text-lg leading-none"
                          aria-label={`Usuń: ${item.text}`}
                        >
                          ×
                        </button>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      <form
        className="flex gap-2 mt-3"
        onSubmit={(e) => {
          e.preventDefault();
          addCustomItem(draft);
          setDraft("");
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Dodaj własny punkt…"
          className="flex-1 min-w-0 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-ocean"
        />
        <button type="submit" className="rounded-lg bg-ocean text-white text-sm font-semibold px-3">
          Dodaj
        </button>
      </form>
      <p className="text-[11px] text-gray-400 mt-2">Postęp zapisuje się w tym telefonie i działa offline.</p>
    </section>
  );
}
