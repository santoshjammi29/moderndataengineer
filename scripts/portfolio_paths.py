"""Locations of learning tracks within the portfolio checkouts."""

TRACKS = {
    "azure-cheat-sheet": "databricks-handbook/azure-reference",
    "azure-databricks-project-blueprints": "databricks-handbook/projects/blueprints",
    "data-engineering-interview-handbook": "data-system-design-handbook/interview-preparation",
    "dbt-handbook": "sql-handbook/dbt",
    "enterprise-banking-risk-alm-lakehouse": "databricks-handbook/projects/banking-risk",
    "security-handbook": "dataops-cicd-handbook/security",
    "spark-experiments": "pyspark-handbook/experiments",
    "streaming-handbook": "data-system-design-handbook/streaming",
}


def track_path(name: str) -> str:
    return TRACKS.get(name, name)
