import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { TopicHubClient, type TopicConcept } from "@/components/topic-hub-client";
import { GitRecoverySimulator } from "@/components/calculators/git-recovery-simulator";
import { DockerDataLabCard } from "@/components/dataops/docker-data-lab-card";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Git Internals, Hooks & DevOps Scripting Hub",
  description:
    "Git rebase, bisect, worktrees, conflict recovery, pre-push quality hooks, Docker data engineering containers, and safe Bash/Python/PowerShell DevOps automation.",
  path: "/git-devops",
  ogImage: "/icon-512.png",
});

const PAT = /\b(git|rebase|bisect|cherry-pick|worktree|bash|shell|powershell|scripting|hook|merge conflict|branch|ci\/cd|gitops|docker|dockerfile|container|compose|distroless)\b/i;

export default function GitDevopsPage() {
  const items = (dataConceptsJson as unknown as TopicConcept[]).filter((c) =>
    PAT.test([c.term, c.category, c.definition, c.explanation].filter(Boolean).join(" "))
  );
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading Git & DevOps Scripting Hub...</div>}>
      <TopicHubClient
        badgeLabel="Git & DevOps Scripting"
        badgeClass="bg-slate-700 text-white"
        stackLabel="Git Internals · Bisect · Worktrees · Hooks · Bash/PowerShell"
        title="Git Internals & DevOps Scripting"
        subtitle="Master safe history repair, automated bisect regression hunting, parallel git worktrees, secret-scanning hooks, and defensive shell scripting."
        githubUrl="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/dataops-cicd/banking-core-infrastructure/coding"
        githubLabel="Open Git & Coding Labs"
        secondaryHref="/dataops"
        secondaryLabel="DataOps Hub"
        kpis={[
          { label: "Git/DevOps Concepts", value: String(items.length) },
          { label: "Hands-On Drills", value: "Bisect & Conflict" },
          { label: "Pre-Push Gates", value: "3 Repos" },
          { label: "Languages", value: "Bash · Py · PS" },
        ]}
        pillarsHeading="Core Git & Scripting Pillars"
        pillars={[
          { title: "1. Git Object Model", detail: "Understand blobs, trees, commits, and tags so recovery with reflog and fsck is deterministic." },
          { title: "2. Binary-Search Bisect", detail: "Isolate the exact regression commit across 1,000+ commits in ~10 automated test steps." },
          { title: "3. Safe Rebase vs Merge", detail: "Never force-push shared main; use --force-with-lease only on private feature branches." },
          { title: "4. Parallel Worktrees", detail: "Check out hotfixes and PR reviews side by side without stashing dirty working trees." },
          { title: "5. Pre-Push CI Hooks", detail: "Block leaked secrets (gitleaks), lint failures, and broken tests before code ever leaves localhost." },
          { title: "6. Strict Shell Guards", detail: "Start Bash scripts with set -euo pipefail and quote every variable expansion to avoid silent partial runs." },
        ]}
        snippets={[
          {
            title: "Automated git bisect Regression Hunt",
            language: "bash",
            note: "Finds the exact commit that broke pytest in O(log N) steps.",
            code: "git bisect start HEAD v1.4.0\ngit bisect run pytest -q tests/test_ledger.py\ngit bisect reset",
          },
          {
            title: "Defensive Bash Script Header",
            language: "bash",
            note: "Fail fast on errors, unset variables, or broken pipes.",
            code: "#!/usr/bin/env bash\nset -euo pipefail\nIFS=$'\\n\\t'\n\nreadonly TARGET_ENV=\"${1:?usage: deploy.sh <env>}\"\necho \"Deploying safely to ${TARGET_ENV}...\"",
          },
        ]}
        whiteboards={[
          { id: "beginner_to_prod_dataops_lifecycle", title: "Beginner to Prod DataOps Lifecycle", note: "Branching, PR checks, hooks, and release promotion." },
          { id: "lakehouse_cicd_promotion_lifecycle_architecture", title: "CI/CD Promotion Lifecycle", note: "Immutable artifacts and controlled environment gates." },
          { id: "secret_scanning_defense_in_depth", title: "Secret Scanning Defense in Depth", note: "Pre-commit, pre-push, and server-side gitleaks controls." },
        ]}
        resources={[
          { kind: "Hands-On Lab", label: "Docker for Data Engineers Lab", href: "https://github.com/santoshjammi29/data-engineering-handbook/tree/main/data-system-design/labs/docker_for_data_engineers" },
          { kind: "Official Docs", label: "Git Reference Manual (git-scm.com)", href: "https://git-scm.com/docs" },
          { kind: "Book", label: "Pro Git — Git Internals", href: "https://git-scm.com/book/en/v2/Git-Internals-Plumbing-and-Porcelain" },
          { kind: "Security", label: "Gitleaks Secret Scanning", href: "https://github.com/gitleaks/gitleaks" },
          { kind: "Shell", label: "ShellCheck Static Analyzer", href: "https://www.shellcheck.net/" },
        ]}
        conceptsHeading="Git & DevOps Concepts"
        items={items}
        interactiveSlot={
          <div className="space-y-4">
            <GitRecoverySimulator />
            <DockerDataLabCard />
          </div>
        }
      />
    </Suspense>
  );
}
