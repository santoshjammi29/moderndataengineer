"""Locations of learning tracks within the consolidated data-engineering-handbook monorepo."""

TRACKS = {
    "databricks-handbook": "data-engineering-handbook/databricks",
    "azure-cheat-sheet": "data-engineering-handbook/databricks/azure-reference",
    "azure-databricks-project-blueprints": "data-engineering-handbook/databricks/projects/blueprints",
    "enterprise-banking-risk-alm-lakehouse": "data-engineering-handbook/databricks/projects/banking-risk",
    "pyspark-handbook": "data-engineering-handbook/pyspark",
    "spark-experiments": "data-engineering-handbook/pyspark/experiments",
    "sql-handbook": "data-engineering-handbook/sql",
    "dbt-handbook": "data-engineering-handbook/sql/dbt",
    "data-system-design-handbook": "data-engineering-handbook/data-system-design",
    "streaming-handbook": "data-engineering-handbook/data-system-design/streaming",
    "data-engineering-interview-handbook": "data-engineering-handbook/data-system-design/interview-preparation",
    "dataops-cicd-handbook": "data-engineering-handbook/dataops-cicd",
    "security-handbook": "data-engineering-handbook/dataops-cicd/security",
    "python-fullstack-engineering": "data-engineering-handbook/python-fullstack-engineering",
    "curriculum-1200": "data-engineering-handbook/curriculum-1200",
    "production-chronicles": "data-engineering-handbook/production-chronicles",
}


def track_path(name: str) -> str:
    return TRACKS.get(name, name)
