"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";

const DEFAULT_V1 = JSON.stringify({ order_id: "string", amount_cents: "int", status: "string" }, null, 2);
const DEFAULT_V2 = JSON.stringify({ order_id: "string", amount_cents: "int", status: "string", currency: "string?" }, null, 2);

export function SchemaContractDiff() {
  const [v1, setV1] = useState(DEFAULT_V1);
  const [v2, setV2] = useState(DEFAULT_V2);

  const result = useMemo(() => {
    try {
      const a = JSON.parse(v1) as Record<string, string>;
      const b = JSON.parse(v2) as Record<string, string>;
      const issues: string[] = [];
      const ok: string[] = [];
      for (const [k, t] of Object.entries(a)) {
        if (!(k in b)) issues.push(`BREAKING: dropped or renamed column '${k}'`);
        else if (b[k] !== t) issues.push(`BREAKING: type changed for '${k}' (${t} → ${b[k]})`);
      }
      for (const [k, t] of Object.entries(b)) {
        if (!(k in a)) {
          if (t.endsWith("?")) ok.push(`ADDITIVE: nullable column '${k}: ${t}' allowed`);
          else issues.push(`BREAKING: new non-nullable column '${k}: ${t}' (use '?' for nullable)`);
        }
      }
      return { error: null, issues, ok };
    } catch {
      return { error: "Invalid JSON — fix syntax to evaluate compatibility.", issues: [], ok: [] };
    }
  }, [v1, v2]);

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm sm:text-base font-bold">Interactive Schema Contract Compatibility Gate</h2>
        <span className={`text-[11px] font-mono px-2 py-0.5 rounded-full text-white ${result.error || result.issues.length > 0 ? "bg-rose-700" : "bg-emerald-700"}`}>
          {result.error ? "ERROR" : result.issues.length > 0 ? "BLOCK (v2 required)" : "PASS (compatible)"}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <label className="space-y-1">
          <span className="font-semibold text-[var(--muted-foreground)]">Contract v1 (JSON)</span>
          <textarea rows={5} value={v1} onChange={(e) => setV1(e.target.value)} className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] p-2 font-mono text-xs" />
        </label>
        <label className="space-y-1">
          <span className="font-semibold text-[var(--muted-foreground)]">Proposed v2 (JSON)</span>
          <textarea rows={5} value={v2} onChange={(e) => setV2(e.target.value)} className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] p-2 font-mono text-xs" />
        </label>
      </div>
      {result.error && <p className="text-xs text-rose-700 dark:text-rose-400">{result.error}</p>}
      <ul className="space-y-1 text-xs">
        {result.issues.map((msg, i) => (
          <li key={`i-${i}`} className="flex items-center gap-1.5 text-rose-700 dark:text-rose-400">
            <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> {msg}
          </li>
        ))}
        {result.ok.map((msg, i) => (
          <li key={`o-${i}`} className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> {msg}
          </li>
        ))}
      </ul>
    </div>
  );
}
