import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { TopicHubClient, type TopicConcept } from "@/components/topic-hub-client";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Banking Risk, ALM & Regulated Ledger Engineering Hub",
  description:
    "European banking compliance (DNB, ECB, BCBS 239), IFRS 9 ECL staging, IRRBB ALM simulations, Decimal(ROUND_HALF_EVEN), and double-entry ledgers.",
  path: "/banking",
  ogImage: "/icon-512.png",
});

const PAT = /\b(banking|alm|ifrs 9|ecl|irrbb|bcbs|settlement|ledger|double-entry|fraud|aml|risk|monte carlo|decimal|regulatory|reconciliation)\b/i;

export default function BankingPage() {
  const items = (dataConceptsJson as unknown as TopicConcept[]).filter((c) =>
    PAT.test([c.term, c.category, c.definition, c.explanation].filter(Boolean).join(" "))
  );
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading Banking Risk & ALM Hub...</div>}>
      <TopicHubClient
        badgeLabel="Regulated Banking · ALM"
        badgeClass="bg-amber-700 text-white"
        stackLabel="BCBS 239 · IFRS 9 · IRRBB · Double-Entry · Decimal"
        title="Banking Risk, ALM & Regulated Platforms"
        subtitle="High-integrity financial data engineering: exact monetary precision, idempotent double-entry ledgers, regulatory lineage, and cutover safety."
        githubUrl="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/projects/banking-risk"
        githubLabel="Open Banking Risk Track"
        secondaryHref="/python"
        secondaryLabel="Python Flagship"
        kpis={[
          { label: "Banking Concepts", value: String(items.length) },
          { label: "Banking Controls", value: "32" },
          { label: "Whiteboards", value: "3" },
          { label: "Precision Rule", value: "ROUND_HALF_EVEN" },
        ]}
        pillarsHeading="Core Banking Engineering Pillars"
        pillars={[
          { title: "1. Zero-Float Monetary Math", detail: "Use Decimal with ROUND_HALF_EVEN everywhere; floating-point arithmetic is banned for money." },
          { title: "2. Idempotent Double-Entry", detail: "Enforce balanced debits == credits per journal entry with unique idempotency keys." },
          { title: "3. BCBS 239 Traceability", detail: "Maintain automated, auditable lineage from core banking source events to regulatory filings." },
          { title: "4. IFRS 9 & IRRBB Shocks", detail: "Version model assumptions and snapshot datasets deterministically for reproducible ECL/NII runs." },
          { title: "5. Tombstone-Safe CDC Replay", detail: "Retain highest source sequence including deletes so historical payments can never resurrect." },
          { title: "6. Change-Window Governance", detail: "Bind immutable artifacts to approvals, validate rollback vs forward-repair, and reconcile live keys." },
        ]}
        snippets={[
          {
            title: "Banker's Rounding Precision Helper",
            language: "python",
            note: "Never use binary float for currency calculations.",
            code: "from decimal import Decimal, ROUND_HALF_EVEN\n\nCENT = Decimal(\"0.01\")\n\ndef to_money(value: str | int | Decimal) -> Decimal:\n    return Decimal(str(value)).quantize(CENT, rounding=ROUND_HALF_EVEN)",
          },
          {
            title: "Double-Entry Balance Invariant Check",
            language: "sql",
            note: "Fail the WAP publish gate if any journal entry is unbalanced.",
            code: "SELECT journal_id, SUM(debit_amount) - SUM(credit_amount) AS imbalance\nFROM staging.ledger_postings\nGROUP BY journal_id\nHAVING SUM(debit_amount) <> SUM(credit_amount);",
          },
        ]}
        whiteboards={[
          { id: "banking_risk_alm_bcbs239_architecture", title: "Banking Risk, ALM & BCBS 239", note: "Regulatory reporting pipeline, staging, and lineage." },
          { id: "fastapi_idempotent_double_entry_ledger", title: "FastAPI Idempotent Double-Entry Ledger", note: "Idempotency keys, atomic commits, and audit trails." },
          { id: "governed_banking_ai_hitl_architecture", title: "Governed Banking AI & HITL", note: "Model risk controls and auditable human approvals." },
        ]}
        resources={[
          { kind: "Standard", label: "BIS BCBS 239 Risk Data Aggregation", href: "https://www.bis.org/publ/bcbs239.htm" },
          { kind: "Standard", label: "IFRS 9 Financial Instruments", href: "https://www.ifrs.org/issued-standards/list-of-standards/ifrs-9-financial-instruments/" },
          { kind: "Python", label: "Python decimal Module Docs", href: "https://docs.python.org/3/library/decimal.html" },
          { kind: "Case Study", label: "Replaying a Payment Feed (docs/01.md)", href: "https://github.com/santoshjammi29/SantoshJammiProfile/blob/main/docs/01.md" },
        ]}
        conceptsHeading="Banking & Risk Concepts"
        items={items}
      />
    </Suspense>
  );
}
