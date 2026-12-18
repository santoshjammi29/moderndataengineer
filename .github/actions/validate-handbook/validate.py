#!/usr/bin/env python3
"""Zero-dependency Python stdlib static validator for handbook repositories."""

from __future__ import annotations

import ast
import json
import os
import re
import sys
import time
from pathlib import Path
from urllib.parse import unquote

BANNED_DIRS = {
    ".devcontainer",
    "spark-warehouse",
    "metastore_db",
    "labs",
    "datasets",
    "sample_data",
    ".ipynb_checkpoints",
}

BANNED_FILENAMES = {
    "dockerfile",
    "docker-compose.yml",
    "docker-compose.yaml",
    "compose.yml",
    "compose.yaml",
    "derby.log",
}

BANNED_EXTS = {
    ".parquet",
    ".csv",
    ".tsv",
    ".orc",
    ".avro",
    ".xlsx",
    ".xls",
    ".db",
    ".sqlite",
    ".sqlite3",
    ".jar",
    ".whl",
    ".zip",
    ".tar",
    ".gz",
}

SKIP_DIRS = {".git", "node_modules", ".next", ".venv", "__pycache__"}

FENCED_CODE_RE = re.compile(r"(^|\n)[ \t]*(```+|~~~+)[^\n]*\n.*?\n[ \t]*\2[ \t]*(?=\n|$)", re.DOTALL)
HTML_COMMENT_RE = re.compile(r"<!--.*?-->", re.DOTALL)
INLINE_CODE_RE = re.compile(r"`[^`\n]+`")
MD_LINK_RE = re.compile(r"!?\[[^\]]*\]\(([^)]+)\)")
SKIP_SCHEMES = ("http://", "https://", "mailto:", "tel:", "data:", "sidecar://", "conversation://")


def _parse_bool(env_name: str, default: bool) -> bool:
    raw = os.environ.get(env_name)
    if raw is None or raw.strip() == "":
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


def _parse_int(env_name: str, default: int) -> int:
    raw = os.environ.get(env_name)
    if raw is None or raw.strip() == "":
        return default
    return int(raw.strip())


def _expr_mentions_spark_session(node: ast.AST) -> bool:
    for child in ast.walk(node):
        if isinstance(child, ast.Name) and child.id == "SparkSession":
            return True
        if isinstance(child, ast.Attribute) and child.attr == "SparkSession":
            return True
    return False


def _find_unused_spark_sessions(tree: ast.AST) -> list[tuple[int, str]]:
    """Flag SparkSession variable assignments never referenced outside `.stop()`."""
    issues: list[tuple[int, str]] = []

    def check_scope(stmts: list[ast.stmt]) -> None:
        assigned: dict[str, int] = {}
        nested_funcs: list[ast.FunctionDef | ast.AsyncFunctionDef] = []

        class RefCollector(ast.NodeVisitor):
            def __init__(self) -> None:
                self.used: set[str] = set()

            def visit_FunctionDef(self, node: ast.FunctionDef) -> None:
                return

            def visit_AsyncFunctionDef(self, node: ast.AsyncFunctionDef) -> None:
                return

            def visit_Call(self, node: ast.Call) -> None:
                # Ignore `var.stop()` as a usage of the SparkSession.
                if (
                    isinstance(node.func, ast.Attribute)
                    and node.func.attr == "stop"
                    and isinstance(node.func.value, ast.Name)
                    and not node.args
                    and not node.keywords
                ):
                    return
                self.generic_visit(node)

            def visit_Name(self, node: ast.Name) -> None:
                if isinstance(node.ctx, ast.Load):
                    self.used.add(node.id)

        collector = RefCollector()

        def scan_assigns(node: ast.AST) -> None:
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                nested_funcs.append(node)
                return
            if isinstance(node, ast.Assign) and _expr_mentions_spark_session(node.value):
                for target in node.targets:
                    if isinstance(target, ast.Name):
                        assigned.setdefault(target.id, node.lineno)
            elif (
                isinstance(node, ast.AnnAssign)
                and node.value is not None
                and isinstance(node.target, ast.Name)
                and _expr_mentions_spark_session(node.value)
            ):
                assigned.setdefault(node.target.id, node.lineno)

            for child in ast.iter_child_nodes(node):
                scan_assigns(child)

        for stmt in stmts:
            scan_assigns(stmt)
            collector.visit(stmt)

        for var_name, lineno in assigned.items():
            if var_name not in collector.used:
                issues.append((lineno, var_name))

        for fn in nested_funcs:
            check_scope(fn.body)

    if isinstance(tree, ast.Module):
        check_scope(tree.body)
    return issues


def _has_balanced_sql_comments(text: str) -> bool:
    depth = 0
    in_single = False
    in_line_comment = False
    i = 0
    n = len(text)
    while i < n:
        ch = text[i]
        nxt = text[i + 1] if i + 1 < n else ""
        if in_line_comment:
            if ch == "\n":
                in_line_comment = False
            i += 1
            continue
        if in_single:
            if ch == "'":
                if nxt == "'":
                    i += 2
                    continue
                in_single = False
            i += 1
            continue
        if ch == "-" and nxt == "-":
            in_line_comment = True
            i += 2
            continue
        if ch == "'":
            in_single = True
            i += 1
            continue
        if ch == "/" and nxt == "*":
            depth += 1
            i += 2
            continue
        if ch == "*" and nxt == "/":
            if depth == 0:
                return False
            depth -= 1
            i += 2
            continue
        i += 1
    return depth == 0


def _extract_manifest_paths(data: object) -> list[str]:
    paths: list[str] = []
    if isinstance(data, dict):
        for key, val in data.items():
            if key in {"relative_path", "path"} and isinstance(val, str) and val.strip():
                paths.append(val.strip())
            else:
                paths.extend(_extract_manifest_paths(val))
    elif isinstance(data, list):
        for item in data:
            paths.extend(_extract_manifest_paths(item))
    return paths


def _clean_markdown_target(raw_target: str) -> str:
    target = raw_target.strip()
    if target.startswith("<") and ">" in target:
        target = target[1 : target.index(">")].strip()
    elif " " in target:
        target = target.split()[0].strip()
    return target


def main() -> int:
    start = time.monotonic()
    root = Path(".").resolve()

    max_file_kb = _parse_int("INPUT_MAX_FILE_KB", 500)
    max_file_bytes = max_file_kb * 1024
    require_manifest = _parse_bool("INPUT_REQUIRE_MANIFEST", True)
    allow_notebooks = _parse_bool("INPUT_ALLOW_NOTEBOOKS", False)
    check_unused_spark = _parse_bool("INPUT_CHECK_UNUSED_SPARK", True)

    violations: list[str] = []
    counts = {
        "files": 0,
        "py": 0,
        "json": 0,
        "sql": 0,
        "md": 0,
        "ipynb": 0,
        "links_checked": 0,
        "manifest_paths_checked": 0,
    }

    for dirpath, dirnames, filenames in os.walk(root):
        rel_dir = Path(dirpath).relative_to(root)
        kept_dirs: list[str] = []
        for d in dirnames:
            if d in SKIP_DIRS:
                continue
            if d in BANNED_DIRS:
                rel_banned = (rel_dir / d).as_posix() if str(rel_dir) != "." else d
                violations.append(f"Banned directory present: {rel_banned}/")
                continue
            kept_dirs.append(d)
        dirnames[:] = kept_dirs

        for fname in filenames:
            fpath = Path(dirpath) / fname
            rel_path = fpath.relative_to(root).as_posix()
            counts["files"] += 1
            lower_name = fname.lower()
            suffix = fpath.suffix.lower()

            if lower_name in BANNED_FILENAMES or lower_name.startswith("dockerfile."):
                violations.append(f"Banned file present: {rel_path}")

            if suffix in BANNED_EXTS or ".sqlite" in lower_name and suffix.startswith(".sqlite"):
                violations.append(f"Banned extension ({suffix or lower_name}): {rel_path}")

            try:
                size = fpath.stat().st_size
            except OSError as exc:
                violations.append(f"Cannot stat {rel_path}: {exc}")
                continue
            if size > max_file_bytes:
                violations.append(
                    f"File exceeds {max_file_kb} KB ({size / 1024:.1f} KB): {rel_path}"
                )

            if suffix == ".ipynb":
                counts["ipynb"] += 1
                if not allow_notebooks:
                    violations.append(f"Disallowed notebook (.ipynb): {rel_path}")
                else:
                    try:
                        nb = json.loads(fpath.read_text(encoding="utf-8"))
                        for idx, cell in enumerate(nb.get("cells", [])):
                            if cell.get("outputs"):
                                violations.append(
                                    f"Notebook cell {idx} has non-empty outputs: {rel_path}"
                                )
                            if cell.get("execution_count") is not None:
                                violations.append(
                                    f"Notebook cell {idx} has non-null execution_count: {rel_path}"
                                )
                    except Exception as exc:
                        violations.append(f"Invalid notebook JSON in {rel_path}: {exc}")

            elif suffix == ".py":
                counts["py"] += 1
                try:
                    src = fpath.read_text(encoding="utf-8")
                    tree = ast.parse(src, filename=rel_path)
                    if check_unused_spark:
                        for lineno, var_name in _find_unused_spark_sessions(tree):
                            violations.append(
                                f"Unused SparkSession `{var_name}` at {rel_path}:{lineno}"
                            )
                except SyntaxError as exc:
                    violations.append(f"Python SyntaxError in {rel_path}:{exc.lineno}: {exc.msg}")
                except Exception as exc:
                    violations.append(f"Failed to parse Python file {rel_path}: {exc}")

            elif suffix == ".json":
                counts["json"] += 1
                try:
                    json.loads(fpath.read_text(encoding="utf-8"))
                except Exception as exc:
                    violations.append(f"Invalid JSON in {rel_path}: {exc}")

            elif suffix == ".sql":
                counts["sql"] += 1
                try:
                    sql_text = fpath.read_text(encoding="utf-8")
                    if not sql_text.strip():
                        violations.append(f"Empty SQL file: {rel_path}")
                    elif not _has_balanced_sql_comments(sql_text):
                        violations.append(f"Unbalanced /* */ block comment in SQL: {rel_path}")
                except Exception as exc:
                    violations.append(f"Failed to read SQL file {rel_path}: {exc}")

            elif suffix == ".md":
                counts["md"] += 1
                try:
                    md_text = fpath.read_text(encoding="utf-8")
                except Exception as exc:
                    violations.append(f"Failed to read Markdown file {rel_path}: {exc}")
                    continue

                stripped = FENCED_CODE_RE.sub("\n", md_text)
                stripped = HTML_COMMENT_RE.sub("", stripped)
                stripped = INLINE_CODE_RE.sub("", stripped)

                for match in MD_LINK_RE.finditer(stripped):
                    raw_target = _clean_markdown_target(match.group(1))
                    if (
                        not raw_target
                        or raw_target.startswith("#")
                        or raw_target.lower().startswith(SKIP_SCHEMES)
                    ):
                        continue
                    path_part = unquote(raw_target.split("#", 1)[0].split("?", 1)[0]).strip()
                    if not path_part:
                        continue
                    counts["links_checked"] += 1
                    candidate = (
                        (root / path_part.lstrip("/")).resolve()
                        if path_part.startswith("/")
                        else (fpath.parent / path_part).resolve()
                    )
                    if not candidate.is_relative_to(root):
                        violations.append(
                            f"Relative link escapes repository root in {rel_path}: {raw_target}"
                        )
                    elif not candidate.exists():
                        violations.append(
                            f"Broken relative link in {rel_path}: {raw_target}"
                        )

    if require_manifest:
        taxonomy_candidates = [root / "TAXONOMY.md", root / "docs" / "TAXONOMY.md"]
        taxonomy_file = next((p for p in taxonomy_candidates if p.is_file()), None)
        if taxonomy_file is None or not taxonomy_file.read_text(encoding="utf-8").strip():
            violations.append(
                "Missing or empty TAXONOMY.md (checked TAXONOMY.md and docs/TAXONOMY.md)"
            )

        manifest_path = root / "manifest.json"
        if not manifest_path.is_file():
            violations.append("Missing required manifest.json at repository root")
        else:
            try:
                manifest_data = json.loads(manifest_path.read_text(encoding="utf-8"))
                if not manifest_data:
                    violations.append("manifest.json is empty")
                else:
                    for ref_path in _extract_manifest_paths(manifest_data):
                        counts["manifest_paths_checked"] += 1
                        resolved_ref = (root / ref_path).resolve()
                        if not resolved_ref.is_relative_to(root):
                            violations.append(
                                f"manifest.json path escapes repository root: {ref_path}"
                            )
                        elif not resolved_ref.exists():
                            violations.append(
                                f"manifest.json references missing path: {ref_path}"
                            )
            except Exception as exc:
                violations.append(f"Invalid manifest.json: {exc}")

    elapsed = time.monotonic() - start
    status_label = "PASS" if not violations else "FAIL"

    summary_lines = [
        f"### Handbook Static Validator — {status_label}",
        "",
        "| Metric | Value |",
        "|---|---|",
        f"| Runtime | `{elapsed:.2f}s` |",
        f"| Total Files Scanned | `{counts['files']}` |",
        f"| Python / JSON / SQL / MD / IPYNB | `{counts['py']}` / `{counts['json']}` / `{counts['sql']}` / `{counts['md']}` / `{counts['ipynb']}` |",
        f"| Relative Markdown Links Checked | `{counts['links_checked']}` |",
        f"| Manifest Paths Checked | `{counts['manifest_paths_checked']}` |",
        f"| Violations Found | `{len(violations)}` |",
        "",
    ]

    if violations:
        summary_lines.append("#### Violations")
        for item in violations[:100]:
            summary_lines.append(f"- {item}")
        if len(violations) > 100:
            summary_lines.append(f"- ... and {len(violations) - 100} more")

    summary_md = "\n".join(summary_lines) + "\n"
    print(summary_md)

    summary_file = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary_file:
        with open(summary_file, "a", encoding="utf-8") as fh:
            fh.write(summary_md)

    return 0 if not violations else 1


if __name__ == "__main__":
    sys.exit(main())
