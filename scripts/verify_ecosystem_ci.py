#!/usr/bin/env python3
"""Run local checks for the adjacent Modern Data Engineering repositories."""

from portfolio_paths import track_path
import re
import subprocess
import sys
from pathlib import Path

HUB_DIR = Path(__file__).resolve().parent.parent

REPOSITORIES = (
    "moderndataengineer",
    "databricks-handbook",
    "pyspark-handbook",
    "sql-handbook",
    "dbt-handbook",
    "streaming-handbook",
    "dataops-cicd-handbook",
    "data-system-design-handbook",
    "data-engineering-interview-handbook",
    "azure-cheat-sheet",
    "azure-databricks-project-blueprints",
    "enterprise-banking-risk-alm-lakehouse",
    "spark-experiments",
    "security-handbook",
)


def run_check(repo_dir: Path, command: list[str]) -> str:
    """Return an empty string on success or the last output lines on failure."""
    try:
        subprocess.run(
            command,
            cwd=repo_dir,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            check=True,
        )
    except OSError as error:
        return str(error)
    except subprocess.CalledProcessError as error:
        return "\n".join(error.stdout.strip().splitlines()[-8:]) or f"Exit status {error.returncode}"
    return ""


def main() -> int:
    """Print the result of each check and fail on any required check failure."""
    failed = False

    canonical_whiteboards = {p.name for p in (HUB_DIR / "assets/whiteboards").glob("*.webp")}
    if len(canonical_whiteboards) != 55:
        print(f"moderndataengineer: expected 55 canonical whiteboards, found {len(canonical_whiteboards)}", flush=True)
        failed = True

    for repo in REPOSITORIES:
        repo_dir = HUB_DIR if repo == "moderndataengineer" else HUB_DIR.parent / track_path(repo)
        if not (repo_dir / "README.md").is_file():
            print(f"{repo}: missing checkout", flush=True)
            failed = True
            continue

        docs = repo_dir / "docs"
        catalogs = list((docs / "whiteboard_diagrams").glob("README.md"))
        if repo == "databricks-handbook":
            catalogs.extend((docs / "whiteboards").glob("*.md"))
        indexed = set()
        for catalog in catalogs:
            indexed.update(re.findall(r"assets/whiteboards/([\w-]+\.webp)", catalog.read_text()))

        if repo == "moderndataengineer":
            if canonical_whiteboards != indexed:
                print(f"{repo}: catalog mismatch {sorted(canonical_whiteboards ^ indexed)}", flush=True)
                failed = True
        else:
            dup_dir = repo_dir / "assets/whiteboards"
            if dup_dir.exists():
                print(f"{repo}: duplicate assets/whiteboards directory must be removed", flush=True)
                failed = True
            unknown = indexed - canonical_whiteboards
            if not indexed or unknown:
                print(f"{repo}: invalid or empty canonical whiteboard refs {sorted(unknown)}", flush=True)
                failed = True

        if repo == "moderndataengineer":
            checks = [["npm", "run", "content:shard"], ["npm", "test"]]
        elif repo == "databricks-handbook":
            checks = [["make", "check"]]
        elif repo == "data-engineering-interview-handbook":
            print("  Local test suite: none configured. See Handbook CI for static checks.")
            continue
        else:
            runner = sys.executable
            for candidate_root in (repo_dir, *repo_dir.parents):
                venv_py = candidate_root / ".venv" / "bin" / "python"
                if venv_py.is_file():
                    runner = str(venv_py)
                    break
                if candidate_root == HUB_DIR.parent:
                    break
            if repo == "pyspark-handbook":
                checks = [[runner, "-m", "pytest", "-q", "tests/"]]
            else:
                checks = [[runner, "scripts/run_tests.py"]]

        for command in checks:
            error = run_check(repo_dir, command)
            print(f"  {'FAIL' if error else 'PASS'} {' '.join(command)}", flush=True)
            if error:
                print(error, flush=True)
                failed = True
                break

    return int(failed)


if __name__ == "__main__":
    sys.exit(main())
