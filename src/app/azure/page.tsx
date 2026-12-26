import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { TopicHubClient, type TopicConcept } from "@/components/topic-hub-client";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Azure Data Platform & Lakehouse Hub — DP-203",
  description:
    "Unified Azure Data Engineering hub: ADLS Gen2, ADF, Synapse, Azure SQL, Event Hubs, Key Vault, Entra ID, Private Link, and Bicep IaC.",
  path: "/azure",
  ogImage: "/icon-512.png",
});

const PAT = /\b(azure|adls|adf|data factory|synapse|key vault|bicep|event hub|azure sql|entra|managed identity|private endpoint|private link)\b/i;

export default function AzurePage() {
  const items = (dataConceptsJson as unknown as TopicConcept[]).filter((c) =>
    PAT.test([c.term, c.category, c.definition, c.explanation].filter(Boolean).join(" "))
  );
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading Azure Data Platform Hub...</div>}>
      <TopicHubClient
        slug="azure"
        badgeLabel="Azure · DP-203"
        badgeClass="bg-sky-700 text-white"
        stackLabel="ADLS Gen2 · ADF · Event Hubs · Key Vault · Bicep"
        title="Azure Data Platform & Lakehouse"
        subtitle="High-throughput cloud ingestion, metadata-driven ADF pipelines, hierarchical ADLS Gen2 storage, Managed Identities, and zero-public-IP networking."
        githubUrl="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference"
        githubLabel="Open Azure Reference Track"
        secondaryHref="/azure-sql"
        secondaryLabel="Azure SQL Hub"
        kpis={[
          { label: "Azure Concepts", value: String(items.length) },
          { label: "Whiteboards", value: "11" },
          { label: "Track Words", value: "73K" },
          { label: "Certifications", value: "DP-203 · DP-900" },
        ]}
        pillarsHeading="Core Azure Data Pillars"
        pillars={[
          { title: "1. ADLS Gen2 Hierarchy", detail: "Use hierarchical namespace (HNS) for atomic directory renames, POSIX ACLs, and tiering." },
          { title: "2. Metadata-Driven ADF", detail: "Parameterize copy activities from a control table to eliminate 200 duplicate pipelines." },
          { title: "3. DIU & IR Parallelism", detail: "Right-size Data Integration Units and Self-Hosted IR memory to prevent small-file overhead." },
          { title: "4. Keyless Managed Identity", detail: "Eliminate connection strings and SAS tokens using Entra ID Managed Identities + Key Vault." },
          { title: "5. Private Link & VNet", detail: "Disable public network access across storage, SQL, Key Vault, and Databricks workspaces." },
          { title: "6. Event Hubs Streaming", detail: "Match partition count to peak consumer parallelism and size retention for replay windows." },
        ]}
        snippets={[
          {
            title: "ADLS Gen2 Least-Privilege Container Check (CLI)",
            language: "bash",
            note: "Verify public access is disabled on production storage accounts.",
            code: "az storage account show \\\n  --name stlakehouseprod \\\n  --query \"{publicAccess:allowBlobPublicAccess,networkDefault:networkRuleSet.defaultAction}\"",
          },
          {
            title: "Read Key Vault Secret with DefaultAzureCredential",
            language: "python",
            note: "Zero hardcoded secrets across local dev and Azure prod.",
            code: "from azure.identity import DefaultAzureCredential\nfrom azure.keyvault.secrets import SecretClient\n\nclient = SecretClient(\"https://kv-prod.vault.azure.net/\", DefaultAzureCredential())\ndsn = client.get_secret(\"sql-prod-dsn\").value",
          },
        ]}
        whiteboards={[
          { id: "adls-gen2-hns-storage-architecture", title: "ADLS Gen2 Architecture: HNS, POSIX ACLs & Lifecycle", note: "Hierarchical namespace O(1) rename, abfss:// 4 MB increments, 32-ACL limit, and storage tiers." },
          { id: "adls-gen2-throughput-throttling-security", title: "ADLS Gen2 Scale Limits, 503 Throttling & Zero Trust", note: "60 Gbps ingress, 20k–40k req/s limits, hotspot triage, Private Link, and Entra OAuth2." },
          { id: "adf_hybrid_architecture", title: "ADF Hybrid Ingestion Architecture", note: "SHIR, Private Link, watermarked loads, and ADLS Gen2." },
          { id: "adf_infra_networking_security", title: "ADF Infra, Networking & Zero-Trust", note: "Managed VNet IR, Private Endpoints, HA SHIR, Key Vault & Bicep IaC." },
          { id: "adf_config_cicd_deployment", title: "ADF Config, Git & CI/CD Promotion", note: "DEV-only Git binding, npm ARM build, Global Params & PrePostDeploymentScript." },
          { id: "adf_features_patterns_matrix", title: "ADF Features, Triggers & Patterns", note: "Building blocks, metadata-driven framework, triggers & Copy vs MDF." },
          { id: "adf_logical_execution_flow", title: "ADF Logical Execution Flow", note: "Trigger, Lookup, ForEach, Copy, Databricks Poll & conditional commit." },
          { id: "adf_known_blockers_service_limits", title: "ADF Known Blockers & Service Limits", note: "Lookup 5K/4 MB, 120 activities, ForEach 50/nesting, SHIR OOM & triage." },
          { id: "adf_performance_tuning_settings", title: "ADF Performance Tuning & Settings", note: "DIU sizing (2–256), parallelism, partitioning, retries & FinOps." },
          { id: "azure_sql_service_tiers_architecture", title: "Azure SQL Service Tiers", note: "General Purpose, Business Critical, and Hyperscale." },
          { id: "azure_sql_security_zero_trust_governance", title: "Azure SQL Zero Trust Governance", note: "Entra ID auth, Always Encrypted, and Private Endpoints." },
        ]}
        resources={[
          { kind: "Official Docs", label: "Azure Data Factory Docs", href: "https://learn.microsoft.com/en-us/azure/data-factory/" },
          { kind: "Official Docs", label: "ADLS Gen2 Best Practices", href: "https://learn.microsoft.com/en-us/azure/storage/blobs/data-lake-storage-best-practices" },
          { kind: "Official Docs", label: "Azure Event Hubs Docs", href: "https://learn.microsoft.com/en-us/azure/event-hubs/" },
          { kind: "Architecture", label: "Azure Architecture Center", href: "https://learn.microsoft.com/en-us/azure/architecture/" },
        ]}
        conceptsHeading="Azure Data Concepts"
        items={items}
      />
    </Suspense>
  );
}
