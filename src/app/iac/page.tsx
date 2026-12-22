import { Suspense } from "react";
import dataConceptsJson from "@/data/json/data_concepts.json";
import { TopicHubClient, type TopicConcept } from "@/components/topic-hub-client";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "IaC, Terraform, Bicep & Ansible Automation Hub",
  description:
    "Infrastructure as Code best practices: Terraform modules & remote state locking, Azure Bicep, Ansible playbooks, drift detection, and Helm/K8s.",
  path: "/iac",
  ogImage: "/icon-512.png",
});

const PAT = /\b(terraform|bicep|ansible|iac|infrastructure as code|state file|module|playbook|drift|helm|kubernetes|docker)\b/i;

export default function IacPage() {
  const items = (dataConceptsJson as unknown as TopicConcept[]).filter((c) =>
    PAT.test([c.term, c.category, c.definition, c.explanation].filter(Boolean).join(" "))
  );
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading IaC Hub...</div>}>
      <TopicHubClient
        badgeLabel="Infrastructure as Code"
        badgeClass="bg-slate-700 text-white"
        stackLabel="Terraform · Azure Bicep · Ansible · K8s · Docker"
        title="IaC: Terraform, Bicep & Ansible"
        subtitle="Reproducible, drift-resistant cloud foundations with remote state locking, policy-as-code checks, immutable container builds, and idempotent playbooks."
        githubUrl="https://github.com/santoshjammi29/data-engineering-handbook/tree/main/dataops-cicd"
        githubLabel="Open DataOps & IaC Track"
        secondaryHref="/dataops"
        secondaryLabel="DataOps Hub"
        kpis={[
          { label: "IaC Concepts", value: String(items.length) },
          { label: "Whiteboards", value: "2" },
          { label: "JSON Mentions", value: "2,572" },
          { label: "Infra Files", value: "21+" },
        ]}
        pillarsHeading="Core IaC Pillars"
        pillars={[
          { title: "1. Remote Locked State", detail: "Store Terraform state encrypted in ADLS/S3 with locking enabled — never commit .tfstate." },
          { title: "2. Versioned Modules", detail: "Pin module versions and separate root stacks by blast radius (network vs data platform)." },
          { title: "3. Plan in PR, Apply on Main", detail: "Review deterministic terraform plan outputs in pull requests before promoting." },
          { title: "4. Policy & Secret Gates", detail: "Run checkov/tflint/trivy in CI to block public storage accounts and hardcoded keys." },
          { title: "5. Idempotent Ansible Roles", detail: "Guarantee playbooks converge safely on repeated runs using explicit state declarations." },
          { title: "6. Native Azure Bicep", detail: "Use Bicep what-if previews for zero-state-file Azure resource provisioning." },
        ]}
        snippets={[
          {
            title: "Terraform Remote Azure Backend",
            language: "hcl",
            note: "Encrypted state with lease locking via Azure Blob Storage.",
            code: "terraform {\n  backend \"azurerm\" {\n    resource_group_name  = \"rg-tfstate-prod\"\n    storage_account_name = \"sttfstateprod01\"\n    container_name       = \"tfstate\"\n    key                  = \"lakehouse/prod.terraform.tfstate\"\n    use_azuread_auth     = true\n  }\n}",
          },
          {
            title: "Safe Bicep What-If Deployment",
            language: "bash",
            note: "Preview exact Azure resource deltas before mutating prod.",
            code: "az deployment group what-if \\\n  --resource-group rg-lakehouse-prod \\\n  --template-file infra/main.bicep \\\n  --parameters env=prod",
          },
        ]}
        whiteboards={[
          { id: "ansible_data_platform_automation_architecture", title: "Ansible Data Platform Automation", note: "Inventories, idempotent roles, vaults, and execution." },
          { id: "enterprise_edge_architecture", title: "Enterprise Edge & Infra Architecture", note: "Zero Trust network boundaries and service routing." },
          { id: "databricks_dabs_devops_pipeline", title: "Databricks Asset Bundles (DABs)", note: "Declarative workspace resource promotion across envs." },
        ]}
        resources={[
          { kind: "Official Docs", label: "Terraform Language Docs", href: "https://developer.hashicorp.com/terraform/docs" },
          { kind: "Official Docs", label: "Azure Bicep Documentation", href: "https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/" },
          { kind: "Official Docs", label: "Ansible Documentation", href: "https://docs.ansible.com/" },
          { kind: "Security", label: "Checkov IaC Scanner", href: "https://www.checkov.io/" },
        ]}
        conceptsHeading="IaC & Automation Concepts"
        items={items}
      />
    </Suspense>
  );
}
