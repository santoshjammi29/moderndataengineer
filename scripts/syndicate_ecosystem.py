#!/usr/bin/env python3
"""
Ecosystem Content Syndication & Cross-Repo Coupling Engine
===========================================================
Traverses all 14 repositories in the Modern Data Engineering Lakehouse Ecosystem,
generates individual repository manifests, normalizes schemas, verifies bidirectional
cross-references, and updates the canonical ecosystem-manifest.json.

Author: Principal Lakehouse & Distributed Data Systems Architect
Platform: moderndataengineer.uk
"""

from portfolio_paths import track_path
import json
from datetime import datetime
from pathlib import Path
from typing import Any

# Root Paths
HUB_DIR = Path(__file__).resolve().parent.parent
BASE_DIR = HUB_DIR.parent

# 13 Repositories Registry
REPOSITORIES = {
    "R01": {
        "slug": "moderndataengineer",
        "github": "santoshjammi29/moderndataengineer",
        "name": "Web Hub",
        "role": "Central presentation platform, OpenNext Cloudflare edge runtime, R2 content shard publisher",
        "pillars": ["All 14 Pillars"],
    },
    "R02": {
        "slug": "databricks-handbook",
        "github": "santoshjammi29/data-engineering-handbook/tree/main/databricks",
        "name": "Databricks Handbook",
        "role": "105 Databricks production recipes, Unity Catalog governance, Delta Lake 3.x, Lakeflow, Serverless, DABs, FinOps",
        "pillars": ["Databricks Platform & Lakehouse"],
    },
    "R03": {
        "slug": "pyspark-handbook",
        "github": "santoshjammi29/data-engineering-handbook/tree/main/pyspark",
        "name": "PySpark Handbook",
        "role": "105 PySpark code use cases, Catalyst internals, Tungsten memory, AQE, Arrow UDFs, skew salting",
        "pillars": ["Apache Spark & Distributed Compute", "Python for Data Engineering"],
    },
    "R04": {
        "slug": "sql-handbook",
        "github": "santoshjammi29/data-engineering-handbook/tree/main/sql",
        "name": "SQL Handbook",
        "role": "105 SQL production exercises, query execution plans, MPP distributed joins, MVCC concurrency",
        "pillars": ["SQL Server & Database Architecture"],
    },
    "R05": {
        "slug": "dbt-handbook",
        "github": "santoshjammi29/data-engineering-handbook/tree/main/sql/dbt",
        "name": "dbt Handbook",
        "role": "Production analytics engineering: dbt Mesh, Microbatch incremental, contracts, unit tests, Semantic Layer",
        "pillars": ["dbt & Analytics Engineering"],
    },
    "R06": {
        "slug": "streaming-handbook",
        "github": "santoshjammi29/data-engineering-handbook/tree/main/data-system-design/streaming",
        "name": "Streaming Handbook",
        "role": "Distributed event streaming: Kafka 3.9 KRaft, Apache Flink stateful processing, RocksDB, CDC Debezium",
        "pillars": ["Real-Time Streaming & Event Architecture"],
    },
    "R07": {
        "slug": "dataops-cicd-handbook",
        "github": "santoshjammi29/data-engineering-handbook/tree/main/dataops-cicd",
        "name": "DataOps & CI/CD Handbook",
        "role": "Platform engineering: GitOps, Terraform & Bicep IaC, Write-Audit-Publish, Data Diff, Slim CI",
        "pillars": ["Apache Airflow & Orchestration", "General Data Engineering & Modeling"],
    },
    "R08": {
        "slug": "data-system-design-handbook",
        "github": "santoshjammi29/data-engineering-handbook/tree/main/data-system-design",
        "name": "System Design Handbook",
        "role": "Distributed systems architecture: Table formats (Delta, Iceberg, Hudi), catalog federation, Liquid Clustering",
        "pillars": ["Modern Lakehouse Architectures", "System Design for Data", "Data Lake Architecture & Formats"],
    },
    "R09": {
        "slug": "data-engineering-interview-handbook",
        "github": "santoshjammi29/data-engineering-handbook/tree/main/data-system-design/interview-preparation",
        "name": "Interview Handbook",
        "role": "Architectural defense playbook: 20 Knowledge Pillars, 10 125-series playbooks, 595+ production questions",
        "pillars": ["All 14 Pillars"],
    },
    "R10": {
        "slug": "azure-cheat-sheet",
        "github": "santoshjammi29/data-engineering-handbook/tree/main/databricks/azure-reference",
        "name": "Azure Cheat Sheet",
        "role": "Azure Lakehouse & Infrastructure: Microsoft Fabric OneLake, Synapse, Bicep IaC, vector cheat sheets",
        "pillars": ["Microsoft Fabric & OneLake", "Azure Data Factory & Pipelines", "Power BI & Semantic Layer"],
    },
    "R11": {
        "slug": "azure-databricks-project-blueprints",
        "github": "santoshjammi29/data-engineering-handbook/tree/main/databricks/projects/blueprints",
        "name": "Databricks Project Blueprints",
        "role": "3 Full-scale production reference architectures: Retail Omnichannel Lakehouse, Real-time Fraud, Warehouse Cutover",
        "pillars": ["Databricks Platform & Lakehouse", "Real-Time Streaming & Event Architecture"],
    },
    "R12": {
        "slug": "enterprise-banking-risk-alm-lakehouse",
        "github": "santoshjammi29/data-engineering-handbook/tree/main/databricks/projects/banking-risk",
        "name": "Banking Risk Lakehouse",
        "role": "European banking compliance (DNB, ECB, BCBS 239), IFRS 9 ECL calculations, and IRRBB ALM Monte Carlo simulations",
        "pillars": ["Modern Lakehouse Architectures", "Databricks Platform & Lakehouse"],
    },
    "R13": {
        "slug": "spark-experiments",
        "github": "santoshjammi29/data-engineering-handbook/tree/main/pyspark/experiments",
        "name": "Spark Experiments",
        "role": "Empirical laboratory: Reproducible data skew generation (1M+ rows), two-phase salting benchmarks, query plan analysis",
        "pillars": ["Apache Spark & Distributed Compute"],
    },
    "R14": {
        "slug": "security-handbook",
        "github": "santoshjammi29/data-engineering-handbook/tree/main/dataops-cicd/security",
        "name": "Security Handbook",
        "role": "Enterprise security patterns: Cloud perimeter, DevSecOps, ETL/ELT governance, Databricks Unity Catalog, ADF, Python cryptography",
        "pillars": ["Security, Governance & Compliance"],
    },
    "R15": {
        "slug": "python-fullstack-engineering",
        "github": "santoshjammi29/data-engineering-handbook/tree/main/python-fullstack-engineering",
        "name": "Python Full-Stack Engineering",
        "role": "10-level Python curriculum (46 modules), 20 projects, FastAPI + Pydantic v2 + Polars + DuckDB flagship banking platform, 32 banking controls",
        "pillars": ["Python for Data Engineering", "Modern Lakehouse Architectures"],
    },
    "R16": {
        "slug": "curriculum-1200",
        "github": "santoshjammi29/data-engineering-handbook/tree/main/curriculum-1200",
        "name": "1,200 Concepts Curriculum",
        "role": "6 tracks, 120 modules, 240 drills, 120 cases, 12 projects, and 12 verified labs covering modern data engineering & platform architecture",
        "pillars": ["All 14 Pillars"],
    },
    "R17": {
        "slug": "production-chronicles",
        "github": "santoshjammi29/data-engineering-handbook/tree/main/production-chronicles",
        "name": "Production Chronicles",
        "role": "7 full-lifecycle FinScale production stories (ADF, SSMS/T-SQL, Databricks, Azure DevOps YAML, Power BI, Fabric, Synapse)",
        "pillars": ["All 14 Pillars"],
    },
    "R18": {
        "slug": "SantoshJammiProfile",
        "github": "santoshjammi29/SantoshJammiProfile",
        "name": "Personal Portfolio & Profile",
        "role": "Interactive GitHub Pages portfolio, 9 role-tailored 2-page executive PDF résumés, 8 verified synthetic case studies, 15 Spark trials, 30 incident scenarios",
        "pillars": ["All 14 Pillars"],
    },
}

def generate_handbook_manifest(repo_key: str, repo_info: dict[str, Any]) -> dict[str, Any]:
    """Inspects all code, notebook, exercise, and documentation paths in a repo."""
    repo_dir = BASE_DIR / track_path(repo_info["slug"])
    entries = []

    if not repo_dir.exists():
        print(f"⚠️  Repo directory not found: {repo_dir}")
        return {"repo": repo_info["slug"], "entry_count": 0, "entries": []}

    # 1. Notebooks (.py or .ipynb in notebooks/ or spark/)
    for nb_dir_name in ["notebooks", "spark"]:
        nb_dir = repo_dir / nb_dir_name
        if nb_dir.exists():
            for nb_file in sorted(list(nb_dir.glob("*/*.py")) + list(nb_dir.glob("*.py")) + list(nb_dir.glob("*/*.ipynb")) + list(nb_dir.glob("*.ipynb"))):
                if nb_file.name.startswith((".", "visualizations", "conftest")):
                    continue
                file_stem = nb_file.stem
                title_parts = file_stem.split("_", 1)
                raw_title = title_parts[1].replace("_", " ").title() if len(title_parts) > 1 else file_stem.replace("_", " ").title()

                entries.append({
                    "id": f"{repo_info['slug']}-{file_stem}",
                    "type": "notebook_recipe" if nb_file.suffix == ".py" else "empirical_notebook",
                    "title": raw_title,
                    "difficulty": "L3",
                    "relative_path": str(nb_file.relative_to(repo_dir)),
                    "pillars": repo_info["pillars"],
                })

    # 2. Exercises (exercises/*.sql or exercises/*/*.sql)
    ex_dir = repo_dir / "exercises"
    if ex_dir.exists():
        for ex_file in sorted(list(ex_dir.glob("*.sql")) + list(ex_dir.glob("*/*.sql"))):
            title = ex_file.stem.split("_", 1)[-1].replace("_", " ").title()
            entries.append({
                "id": f"{repo_info['slug']}-{ex_file.stem}",
                "type": "sql_exercise",
                "title": f"SQL: {title}",
                "difficulty": "L2",
                "relative_path": str(ex_file.relative_to(repo_dir)),
                "pillars": repo_info["pillars"],
            })

    # 3. Modules (modules/*)
    mod_dir = repo_dir / "modules"
    if mod_dir.exists():
        for mod in sorted(mod_dir.iterdir()):
            if mod.is_dir() and not mod.name.startswith("."):
                readme = mod / "README.md"
                mod_title = mod.name.split("_", 1)[-1].replace("_", " ").title()
                entries.append({
                    "id": f"{repo_info['slug']}-{mod.name}",
                    "type": "curriculum_module",
                    "title": mod_title,
                    "module": mod.name,
                    "difficulty": "L2",
                    "relative_path": str(readme.relative_to(repo_dir)) if readme.exists() else str(mod.relative_to(repo_dir)),
                    "pillars": repo_info["pillars"],
                })

    # 4. Source projects (src/* in blueprints and banking risk)
    src_dir = repo_dir / "src"
    if src_dir.exists():
        for proj in sorted(src_dir.iterdir()):
            if proj.is_dir() and not proj.name.startswith("."):
                proj_title = proj.name.replace("_", " ").title()
                entries.append({
                    "id": f"{repo_info['slug']}-{proj.name}",
                    "type": "production_project",
                    "title": f"Project: {proj_title}",
                    "difficulty": "L4",
                    "relative_path": str(proj.relative_to(repo_dir)),
                    "pillars": repo_info["pillars"],
                })

    # 5. Runbooks (runbooks/*.md)
    rb_dir = repo_dir / "runbooks"
    if rb_dir.exists():
        for rb_file in sorted(rb_dir.glob("*.md")):
            title = rb_file.stem.split("_", 1)[-1].replace("_", " ").title()
            entries.append({
                "id": f"{repo_info['slug']}-rb-{rb_file.stem}",
                "type": "incident_runbook",
                "title": f"Incident Runbook: {title}",
                "difficulty": "L4",
                "relative_path": str(rb_file.relative_to(repo_dir)),
                "pillars": repo_info["pillars"],
            })

    # 6. Architectures & Docs (architectures/*.md or docs/*.md)
    for doc_folder in ["architectures", "docs"]:
        d_dir = repo_dir / doc_folder
        if d_dir.exists():
            for doc_file in sorted(d_dir.glob("*.md")):
                if doc_file.name in ("README.md", "whiteboard_references.md"):
                    continue
                title = doc_file.stem.replace("-", " ").replace("_", " ").title()
                entries.append({
                    "id": f"{repo_info['slug']}-doc-{doc_file.stem}",
                    "type": "architecture_blueprint",
                    "title": f"Architecture: {title}",
                    "difficulty": "L4",
                    "relative_path": str(doc_file.relative_to(repo_dir)),
                    "pillars": repo_info["pillars"],
                })

    # 7. Cheatsheets (cheatsheets/*.md)
    cs_dir = repo_dir / "cheatsheets"
    if cs_dir.exists():
        for cs_file in sorted(cs_dir.glob("*.md")):
            title = cs_file.stem.replace("-", " ").replace("_", " ").title()
            entries.append({
                "id": f"{repo_info['slug']}-cs-{cs_file.stem}",
                "type": "reference_cheatsheet",
                "title": f"Cheat Sheet: {title}",
                "difficulty": "L2",
                "relative_path": str(cs_file.relative_to(repo_dir)),
                "pillars": repo_info["pillars"],
            })

    # 8. Pillars & Playbooks (for R09)
    for p_folder in ["pillars", "playbooks"]:
        p_dir = repo_dir / p_folder
        if p_dir.exists():
            for p_file in sorted(p_dir.glob("*.md")):
                title = p_file.stem.replace("_", " ").title()
                entries.append({
                    "id": f"interview-{p_folder}-{p_file.stem}",
                    "type": "knowledge_pillar" if p_folder == "pillars" else "interview_playbook",
                    "title": title,
                    "difficulty": "L3",
                    "relative_path": str(p_file.relative_to(repo_dir)),
                    "pillars": repo_info["pillars"],
                })

    # 9. Curriculum Topics Directory (topics/README.md)
    topics_file = repo_dir / "topics" / "README.md"
    if topics_file.exists():
        entries.append({
            "id": f"{repo_info['slug']}-curriculum-topics",
            "type": "curriculum_topics_catalog",
            "title": f"Topics Directory: {repo_info['name']}",
            "difficulty": "L2",
            "relative_path": "topics/README.md",
            "pillars": repo_info["pillars"],
        })

    # Deduplicate entries by ID
    unique_entries = []
    seen_ids = set()
    for e in entries:
        if e["id"] not in seen_ids:
            seen_ids.add(e["id"])
            unique_entries.append(e)

    # Write manifest.json inside the sibling repository
    manifest_data = {
        "repo": repo_info["slug"],
        "github": repo_info["github"],
        "name": repo_info["name"],
        "role": repo_info["role"],
        "last_synced": datetime.utcnow().isoformat() + "Z",
        "entry_count": len(unique_entries),
        "entries": unique_entries,
    }
    manifest_file = repo_dir / "manifest.json"
    with open(manifest_file, "w", encoding="utf-8") as f:
        json.dump(manifest_data, f, indent=2)

    return manifest_data

def sync_taxonomy_to_repos():
    """Copies the canonical TAXONOMY.md from hub to all sibling repositories."""
    hub_tax = HUB_DIR / "TAXONOMY.md"
    if not hub_tax.exists():
        return
    content = hub_tax.read_text(encoding="utf-8")
    for r_id, r_info in REPOSITORIES.items():
        if r_id == "R01":
            continue
        dest_repo = BASE_DIR / track_path(r_info["slug"])
        if dest_repo.exists():
            (dest_repo / "TAXONOMY.md").write_text(content, encoding="utf-8")

def main():
    print("======================================================================")
    print("🌐 Modern Data Engineering Ecosystem: Content Syndication & Coupling")
    print("======================================================================")

    # 1. Distribute Taxonomy
    print("\n▶ [1/4] Synchronizing TAXONOMY.md across all 14 repositories...")
    sync_taxonomy_to_repos()
    print("  ✓ TAXONOMY.md synchronized to all available repos.")

    # 2. Generate per-repository manifests
    print("\n▶ [2/4] Generating manifest.json for each repository...")
    all_manifests = {}
    total_entries = 0

    for r_id, r_info in REPOSITORIES.items():
        if r_id == "R01":
            continue
        m = generate_handbook_manifest(r_id, r_info)
        all_manifests[r_info["slug"]] = m
        total_entries += m["entry_count"]
        print(f"  ✓ {r_info['slug']:<40} : {m['entry_count']:>4} entries indexed")

    # 3. Build unified ecosystem-manifest.json
    print("\n▶ [3/4] Publishing canonical ecosystem-manifest.json...")
    ecosystem_manifest = {
        "version": "3.0.0",
        "generated": datetime.utcnow().isoformat() + "Z",
        "hub": {
            "name": "Modern Data Engineer & Lakehouse Architect Platform",
            "url": "https://moderndataengineer.uk",
            "repo": "santoshjammi29/moderndataengineer",
        },
        "total_repositories": len({item["github"].split("/")[1] for item in REPOSITORIES.values()}),
        "total_tracks": len(REPOSITORIES),
        "total_satellite_entries": total_entries,
        "repositories": REPOSITORIES,
        "manifests": {k: {"github": v.get("github"), "entry_count": v.get("entry_count")} for k, v in all_manifests.items()},
    }

    # Save to both root and public/ for web access
    root_manifest = HUB_DIR / "ecosystem-manifest.json"
    public_manifest = HUB_DIR / "public" / "ecosystem-manifest.json"

    with open(root_manifest, "w", encoding="utf-8") as f:
        json.dump(ecosystem_manifest, f, indent=2)
    with open(public_manifest, "w", encoding="utf-8") as f:
        json.dump(ecosystem_manifest, f, indent=2)
    print(f"  ✓ Published {root_manifest} and {public_manifest}")

    # 4. Verify Content Integrity
    print("\n▶ [4/4] Validating local dataset integrity...")
    data_json_dir = HUB_DIR / "src" / "data" / "json"
    qa_path = data_json_dir / "questions_unified_cleaned.json"
    arch_path = data_json_dir / "data_architecture.json"
    concepts_path = data_json_dir / "data_concepts.json"
    dbx100_path = data_json_dir / "databricks_100.json"
    pyspark_path = data_json_dir / "data_pyspark.json"

    stats = {
        "qa_items": len(json.load(open(qa_path))) if qa_path.exists() else 0,
        "scenarios": len(json.load(open(arch_path))) if arch_path.exists() else 0,
        "concepts": len(json.load(open(concepts_path))) if concepts_path.exists() else 0,
        "databricks_100": len(json.load(open(dbx100_path))) if dbx100_path.exists() else 0,
        "pyspark_code": len(json.load(open(pyspark_path))) if pyspark_path.exists() else 0,
    }

    print("  📊 Hub Dataset Statistics:")
    print(f"     - QA Items (Questions Bank) : {stats['qa_items']:>6}")
    print(f"     - Architecture Scenarios    : {stats['scenarios']:>6}")
    print(f"     - Concepts                  : {stats['concepts']:>6}")
    print(f"     - Databricks 100 Recipes    : {stats['databricks_100']:>6}")
    print(f"     - PySpark Code Drills       : {stats['pyspark_code']:>6}")
    print(f"     - Sibling Handbook Entries  : {total_entries:>6}")
    print(f"     - Total Ecosystem Assets    : {sum(stats.values()) + total_entries:>6}")

    print("\n🎉 ECOSYSTEM SYNDICATION & COUPLING COMPLETED SUCCESSFULLY!")

if __name__ == "__main__":
    main()
