"use client";

import { useState } from "react";
import { GitBranch } from "lucide-react";

const SCENARIOS = [
  {
    id: "reset",
    label: "Accidental reset --hard",
    severity: "HIGH",
    safe: true,
    steps: [
      "git reflog -n 10",
      "git branch recovery <LOST_COMMIT_SHA>",
      "git checkout recovery",
    ],
    note: "Unreachable commits remain in the local reflog for ~30–90 days before gc removes them.",
  },
  {
    id: "secret",
    label: "Leaked API key committed",
    severity: "CRITICAL",
    safe: false,
    steps: [
      "# 1. IMMEDIATELY revoke & rotate the secret in Azure/Cloud/GitHub!",
      "gitleaks detect --source . --redact --exit-code 1",
      "git filter-repo --invert-paths --path .env.leaked  # coordinate force-push",
    ],
    note: "Rewriting history alone is NOT sufficient — assume any pushed secret is already compromised.",
  },
  {
    id: "bad-merge",
    label: "Bad merge pushed to main",
    severity: "HIGH",
    safe: true,
    steps: [
      "git log --oneline --merges -n 5",
      "git revert -m 1 <MERGE_COMMIT_SHA>",
      "git push origin main",
    ],
    note: "Never force-push shared main; git revert -m 1 creates a safe, auditable forward undo.",
  },
  {
    id: "bisect",
    label: "Find regression in 1,000+ commits",
    severity: "MEDIUM",
    safe: true,
    steps: [
      "git bisect start HEAD v1.4.0",
      "git bisect run pytest -q tests/test_ledger.py",
      "git bisect reset",
    ],
    note: "Binary search isolates the exact first bad commit in ~10 automated test steps.",
  },
  {
    id: "detached",
    label: "Edited files in detached HEAD",
    severity: "MEDIUM",
    safe: true,
    steps: [
      "git branch feat/save-detached-work",
      "git checkout feat/save-detached-work",
      "git status",
    ],
    note: "Creates a branch pointer directly at your current commit before switching away.",
  },
];

export function GitRecoverySimulator() {
  const [selected, setSelected] = useState("reset");
  const sc = SCENARIOS.find((s) => s.id === selected) || SCENARIOS[0];

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
          <h2 className="text-sm sm:text-base font-bold">
            Interactive Git Disaster &amp; Recovery Simulator
          </h2>
        </div>
        <span className={`text-[11px] font-mono px-2 py-0.5 rounded-full text-white ${sc.severity === "CRITICAL" ? "bg-rose-700" : sc.severity === "HIGH" ? "bg-amber-700" : "bg-sky-700"}`}>
          {sc.severity}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSelected(s.id)}
            className={`px-2.5 py-1 rounded-full text-xs font-medium border transition ${
              selected === s.id
                ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                : "bg-[var(--background)] border-[var(--border)] hover:border-[var(--primary)]"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <pre className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 text-xs font-mono overflow-x-auto leading-relaxed">
        <code>{sc.steps.join("\n")}</code>
      </pre>

      <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
        <strong className="text-[var(--foreground)]">Safety Note:</strong> {sc.note}
      </p>
    </div>
  );
}
