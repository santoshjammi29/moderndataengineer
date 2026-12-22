"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

const RULES = [
  { re: /\b(YEAR|MONTH|DAY|LOWER|UPPER|LEFT|RIGHT|SUBSTRING|CAST|CONVERT)\s*\(/i, msg: "Function wrapping a column prevents B-Tree index seeks. Rewrite as a half-open range predicate." },
  { re: /LIKE\s+'%[^']+'/i, msg: "Leading wildcard LIKE '%term' forces a full scan. Consider trigram/GIN or full-text search." },
  { re: /\bOR\b/i, msg: "Mixed OR predicates can defeat single-index seeks; verify plan or rewrite as UNION ALL." },
  { re: /!=\s*|<>|\bNOT\s+IN\b/i, msg: "Negation / NOT IN is often non-sargable and NULL-sensitive; prefer NOT EXISTS." },
];

export function SqlSargabilityChecker() {
  const [sql, setSql] = useState("WHERE YEAR(order_date) = 2026 AND email LIKE '%@bank.com'");
  const hits = RULES.filter((r) => r.re.test(sql));

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-3">
      <h2 className="text-sm sm:text-base font-bold">Live SQL Sargability &amp; Anti-Pattern Checker</h2>
      <textarea
        rows={2}
        value={sql}
        onChange={(e) => setSql(e.target.value)}
        aria-label="Paste a SQL WHERE clause"
        className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] p-2.5 text-xs font-mono text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
      />
      {hits.length === 0 ? (
        <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          No obvious non-sargable patterns detected. Always verify with EXPLAIN ANALYZE.
        </div>
      ) : (
        <ul className="space-y-1.5 text-xs">
          {hits.map((h, i) => (
            <li key={i} className="flex items-start gap-2 text-amber-700 dark:text-amber-400">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{h.msg}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
