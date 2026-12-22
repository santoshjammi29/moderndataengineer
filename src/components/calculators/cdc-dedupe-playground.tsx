"use client";

import { useMemo, useState } from "react";
import { Shuffle } from "lucide-react";

interface CdcEvent {
  id: string;
  utc: string;
  seq: number;
  op: "UPSERT" | "DELETE";
  status: string | null;
}

const INITIAL: CdcEvent[] = [
  { id: "A", utc: "10:00", seq: 1, op: "UPSERT", status: "NEW" },
  { id: "A", utc: "10:03", seq: 2, op: "UPSERT", status: "HELD" },
  { id: "A", utc: "10:03", seq: 3, op: "UPSERT", status: "PAID" },
  { id: "B", utc: "10:01", seq: 1, op: "UPSERT", status: "HELD" },
  { id: "B", utc: "10:04", seq: 2, op: "DELETE", status: null },
];

export function CdcDedupePlayground() {
  const [events, setEvents] = useState<CdcEvent[]>(INITIAL);

  const naive = useMemo(() => {
    const out: Record<string, string> = {};
    for (const e of events) {
      if (e.op !== "DELETE") out[e.id] = `${e.status} (${e.utc}#${e.seq})`;
    }
    return out;
  }, [events]);

  const safe = useMemo(() => {
    const winners: Record<string, CdcEvent> = {};
    for (const e of events) {
      const prev = winners[e.id];
      const rank = `${e.utc}#${String(e.seq).padStart(4, "0")}`;
      const prevRank = prev ? `${prev.utc}#${String(prev.seq).padStart(4, "0")}` : "";
      if (!prev || rank > prevRank) winners[e.id] = e;
    }
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(winners)) {
      if (v.op !== "DELETE") out[k] = `${v.status} (${v.utc}#${v.seq})`;
    }
    return out;
  }, [events]);

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm sm:text-base font-bold">Interactive CDC Replay &amp; Tombstone Playground</h2>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setEvents((e) => [...e].reverse())}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--background)] text-xs font-medium hover:border-[var(--primary)] transition"
          >
            <Shuffle className="w-3 h-3" aria-hidden="true" />
            Reverse Order
          </button>
          <button
            type="button"
            onClick={() => setEvents(INITIAL)}
            className="px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--background)] text-xs font-medium hover:border-[var(--primary)] transition"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="text-xs font-mono bg-[var(--background)] border border-[var(--border)] rounded-lg p-2.5 overflow-x-auto space-y-0.5">
        {events.map((e, i) => (
          <div key={i} className="whitespace-nowrap">
            {i + 1}. id={e.id} | {e.utc} seq={e.seq} | {e.op} | {e.status ?? "NULL"}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="rounded-lg border border-rose-700/40 bg-rose-700/5 p-3 space-y-1">
          <div className="font-semibold text-rose-700 dark:text-rose-400">Naive (filter DELETE early, last-write-wins)</div>
          <pre className="font-mono text-[11px]">{JSON.stringify(naive, null, 2)}</pre>
        </div>
        <div className="rounded-lg border border-emerald-700/40 bg-emerald-700/5 p-3 space-y-1">
          <div className="font-semibold text-emerald-700 dark:text-emerald-400">Tombstone-Safe (order by utc,seq across ALL ops)</div>
          <pre className="font-mono text-[11px]">{JSON.stringify(safe, null, 2)}</pre>
        </div>
      </div>
    </div>
  );
}
