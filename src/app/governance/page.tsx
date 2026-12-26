import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { TopicHubClient, type TopicConcept } from "@/components/topic-hub-client";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Data Governance, Unity Catalog & Lineage Hub",
  description:
    "Unity Catalog 3-level namespace, Microsoft Purview, row/column-level security, dynamic masking, GDPR, and BCBS 239 lineage.",
  path: "/governance",
  ogImage: "/icon-512.png",
});

const PAT = /\b(governance|lineage|unity catalog|purview|gdpr|bcbs 239|dora|dnb|ecb|pii|classification|audit log|compliance|steward|openlineage|masking|rls)\b/i;

export default function GovernancePage() {
  const items = (dataConceptsJson as unknown as TopicConcept[]).filter((c) =>
    PAT.test([c.term, c.category, c.definition, c.explanation].filter(Boolean).join(" "))
  );
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading Governance Hub...</div>}>
      <TopicHubClient
        badgeLabel="Governance & Lineage"
        badgeClass="bg-sky-700 text-white"
        stackLabel="Unity Catalog · Purview · RLS/CLS · BCBS 239 · GDPR"
        title="Data Governance, Catalogs & Lineage"
        subtitle="Centralized access control, column-level lineage, dynamic PII masking, and regulated European banking auditability across catalogs."
        githubUrl="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/dataops-cicd/security"
        githubLabel="Open Security & Gov Track"
        secondaryHref="/security"
        secondaryLabel="Security Hub"
        kpis={[
          { label: "Gov Concepts", value: String(items.length) },
          { label: "Whiteboards", value: "5" },
          { label: "JSON Mentions", value: "5,263" },
          { label: "Regulations", value: "BCBS 239 · GDPR" },
        ]}
        pillarsHeading="Core Governance Pillars"
        pillars={[
          { title: "1. 3-Level Namespace", detail: "Organize assets cleanly as catalog.schema.table with environment isolation (dev/qa/prod)." },
          { title: "2. Least-Privilege RBAC", detail: "Grant privileges to Entra ID / SCIM groups — never individual user principals." },
          { title: "3. Row Filters & Column Masks", detail: "Apply dynamic SQL UDF masks and row-level policies directly in the catalog layer." },
          { title: "4. Column-Level Lineage", detail: "Trace every regulatory KPI back to its source system field for BCBS 239 audit readiness." },
          { title: "5. Automated PII Classification", detail: "Tag sensitive columns continuously and block untagged exports or RAG ingestion." },
          { title: "6. Immutable Audit Logs", detail: "Stream system.access.audit events into append-only storage with retention locks." },
        ]}
        snippets={[
          {
            title: "Unity Catalog Dynamic Email Masking",
            language: "sql",
            note: "Mask PII for everyone outside the finance_pii_readers group.",
            code: "CREATE FUNCTION governance.mask_email(email STRING)\nRETURN CASE\n  WHEN is_account_group_member('finance_pii_readers') THEN email\n  ELSE CONCAT('***@', split(email, '@')[1])\nEND;\n\nALTER TABLE prod.core.customers\nALTER COLUMN email SET MASK governance.mask_email;",
          },
          {
            title: "Row-Level Security Filter by Region",
            language: "sql",
            note: "Enforce regional isolation automatically across SQL & Spark.",
            code: "CREATE FUNCTION governance.region_filter(region STRING)\nRETURN is_account_group_member('global_admin')\n  OR (region = 'EU' AND is_account_group_member('eu_analysts'));",
          },
        ]}
        whiteboards={[
          { id: "unity_catalog_architecture", title: "Unity Catalog Architecture", note: "3-level namespace, metastore, external locations, and lineage." },
          { id: "purview_governance_catalog", title: "Microsoft Purview Governance", note: "Enterprise catalog, scanning, sensitivity labels, and policies." },
          { id: "lakehouse_access_masking_lifecycle_architecture", title: "Access & Masking Lifecycle", note: "End-to-end authentication, RBAC, RLS, and audit flow." },
          { id: "snowflake-snowpark-finops-governance", title: "Snowflake Horizon Governance & FinOps", note: "Tag-based Dynamic Masking, Row Access Policies, and Snowpark sandbox." },
          { id: "adls-gen2-throughput-throttling-security", title: "ADLS Gen2 Zero-Trust Network & Identity", note: "Private Endpoints (dfs), Entra OAuth2, SharedKey disabled, and CMK." },
        ]}
        resources={[
          { kind: "Official Docs", label: "Databricks Unity Catalog", href: "https://docs.databricks.com/en/data-governance/unity-catalog/index.html" },
          { kind: "Official Docs", label: "Microsoft Purview Docs", href: "https://learn.microsoft.com/en-us/purview/" },
          { kind: "Standard", label: "BCBS 239 Principles (BIS)", href: "https://www.bis.org/publ/bcbs239.htm" },
          { kind: "Open Spec", label: "OpenLineage Standard", href: "https://openlineage.io/docs/" },
        ]}
        conceptsHeading="Governance & Lineage Concepts"
        items={items}
      />
    </Suspense>
  );
}
