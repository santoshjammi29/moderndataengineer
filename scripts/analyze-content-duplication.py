#!/usr/bin/env python3
"""Reusable technical duplication & content-quality analyzer for JSON knowledge banks.

Performs:
  1. Exact code-block SHA-256 hashing.
  2. Comment/whitespace-normalized code hashing.
  3. Python AST-aware structural hashing (strips docstrings/comments/constant values).
  4. Markdown section-template sequence detection.
  5. Question-to-answer relevance heuristics (keyword overlap).

Usage:
  python3 scripts/analyze-content-duplication.py
  python3 scripts/analyze-content-duplication.py --apply-metadata
"""

from __future__ import annotations

import argparse
import ast
import hashlib
import json
import os
import re
import sys
import tempfile
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

CODE_BLOCK_RE = re.compile(r"```([a-zA-Z0-9_+-]*)[ \t]*\n(.*?)```", re.DOTALL | re.IGNORECASE)
PYTHON_LANGS = {"python", "py"}
HEADING_RE = re.compile(r"^(#{1,4})\s+(.+?)\s*$", re.MULTILINE)
WORD_RE = re.compile(r"[a-zA-Z][a-zA-Z0-9_]{2,}")

STOPWORDS = {
    "the", "and", "for", "with", "that", "this", "from", "into", "using", "across",
    "when", "where", "what", "how", "why", "who", "are", "was", "were", "can", "will",
    "should", "must", "not", "but", "all", "any", "each", "more", "most", "over",
    "under", "between", "through", "during", "before", "after", "about", "design",
    "designing", "build", "building", "system", "systems", "architecture", "data",
    "pipeline", "pipelines", "production", "enterprise", "scalable", "automated",
    "handling", "management", "implement", "implementing", "strategy", "strategies",
}

REMEDIATED_RECORDS: dict[str, dict[str, str]] = {
    "arch-p2-t25-010": {
        "executionLevel": "static-reviewed",
        "reviewStatus": "verified",
        "limitations": (
            "Requires an active Databricks Unity Catalog metastore with system.access.audit "
            "enabled and an external SIEM ingestion endpoint; foreachBatch HTTP sink is "
            "illustrated as a protocol callback and uses driver-bounded collect()."
        ),
        "verificationEvidence": (
            "Remediated in fix/ecosystem-audit-p0-remediation (Round 3): replaced templated "
            "boilerplate with UC system.access.audit incremental export, deterministic "
            "siem_event_id hashing, and explicit StructType JSON-envelope DLQ persistence."
        ),
    },
    "arch-p3-t60-010": {
        "executionLevel": "static-reviewed",
        "reviewStatus": "verified",
        "limitations": (
            "Uses a TicketClient Protocol abstraction for Jira/ServiceNow REST integration; "
            "HTTP auth, rate limiting, and Airflow deployment wiring must be supplied by the caller."
        ),
        "verificationEvidence": (
            "Remediated in fix/ecosystem-audit-p0-remediation (Round 2): replaced templated "
            "boilerplate with idempotent correlation-key lifecycle router handling retries, "
            "deduplicated updates, and auto-resolution."
        ),
    },
}

OLD_DLQ_SNIPPET = """        if failed:
            spark.createDataFrame(failed).withColumn("batch_id", F.lit(batch_id)).write.mode(
                "append"
            ).saveAsTable(dlq_table)"""

NEW_DLQ_SNIPPET = """        if failed:
            from pyspark.sql import types as T

            dlq_schema = T.StructType(
                [
                    T.StructField("event_id", T.StringType(), nullable=True),
                    T.StructField("payload_json", T.StringType(), nullable=False),
                    T.StructField("batch_id", T.LongType(), nullable=False),
                ]
            )
            dlq_rows = [
                (
                    str(rec.get("event_id")) if rec.get("event_id") is not None else None,
                    json.dumps(rec, sort_keys=True, default=str),
                    int(batch_id),
                )
                for rec in failed
            ]
            spark.createDataFrame(dlq_rows, schema=dlq_schema).withColumn(
                "ingested_at", F.current_timestamp()
            ).write.mode("append").saveAsTable(dlq_table)"""


def sha12(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8", errors="replace")).hexdigest()[:12]


def normalize_code(code: str) -> str:
    lines = []
    for raw in code.splitlines():
        stripped = raw.strip()
        if not stripped or stripped.startswith("#"):
            continue
        lines.append(re.sub(r"\s+", " ", stripped))
    return "\n".join(lines)


class _StructuralNormalizer(ast.NodeTransformer):
    """Strip docstrings and constant literal values to reveal structural clones."""

    def visit_Constant(self, node: ast.Constant) -> ast.AST:
        return ast.copy_location(ast.Constant(value=type(node.value).__name__), node)

    def _strip_docstring(self, body: list[ast.stmt]) -> list[ast.stmt]:
        if (
            body
            and isinstance(body[0], ast.Expr)
            and isinstance(body[0].value, ast.Constant)
            and isinstance(body[0].value.value, str)
        ):
            return body[1:]
        return body

    def visit_Module(self, node: ast.Module) -> ast.AST:
        node.body = self._strip_docstring(node.body)
        return self.generic_visit(node)

    def visit_FunctionDef(self, node: ast.FunctionDef) -> ast.AST:
        node.body = self._strip_docstring(node.body)
        return self.generic_visit(node)

    def visit_AsyncFunctionDef(self, node: ast.AsyncFunctionDef) -> ast.AST:
        node.body = self._strip_docstring(node.body)
        return self.generic_visit(node)

    def visit_ClassDef(self, node: ast.ClassDef) -> ast.AST:
        node.body = self._strip_docstring(node.body)
        return self.generic_visit(node)


def python_ast_signature(code: str) -> tuple[str | None, str]:
    """Return (ast_hash, parse_status)."""
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return None, "syntax_error"
    normalized = _StructuralNormalizer().visit(tree)
    dumped = ast.dump(normalized, annotate_fields=True, include_attributes=False)
    return sha12(dumped), "ok"


def section_template_signature(answer: str) -> str:
    headings = [f"{hashes} {re.sub(r'[0-9]+', 'N', title.strip().lower())}" for hashes, title in HEADING_RE.findall(answer)]
    if not headings:
        return "none"
    return " | ".join(headings[:10])


def keyword_overlap_score(question: str, answer: str) -> float:
    q_tokens = {w.lower() for w in WORD_RE.findall(question) if w.lower() not in STOPWORDS}
    if not q_tokens:
        return 1.0
    a_tokens = {w.lower() for w in WORD_RE.findall(answer)}
    return round(len(q_tokens & a_tokens) / len(q_tokens), 3)


def analyze_records(records: list[dict[str, Any]]) -> dict[str, Any]:
    exact_groups: dict[str, list[str]] = defaultdict(list)
    norm_groups: dict[str, list[str]] = defaultdict(list)
    ast_groups: dict[str, list[str]] = defaultdict(list)
    template_counts: Counter[str] = Counter()
    ast_syntax_errors = 0
    ast_parsed_ok = 0
    records_with_code = 0

    record_meta: dict[str, dict[str, Any]] = {}

    for rec in records:
        rid = str(rec.get("id", ""))
        question = str(rec.get("question", ""))
        answer = str(rec.get("answer", ""))
        raw_blocks = CODE_BLOCK_RE.findall(answer)
        blocks = [(lang.lower(), code) for lang, code in raw_blocks if code.strip()]
        primary_lang, primary_code = max(blocks, key=lambda item: len(item[1])) if blocks else ("", "")

        exact_hash = None
        norm_hash = None
        ast_hash = None
        ast_status = "no_code"

        if primary_code.strip():
            records_with_code += 1
            exact_hash = sha12(primary_code.strip())
            norm_hash = sha12(normalize_code(primary_code))
            exact_groups[exact_hash].append(rid)
            norm_groups[norm_hash].append(rid)
            if primary_lang in PYTHON_LANGS:
                ast_hash, ast_status = python_ast_signature(primary_code)
                if ast_status == "ok" and ast_hash:
                    ast_parsed_ok += 1
                    ast_groups[ast_hash].append(rid)
                elif ast_status == "syntax_error":
                    ast_syntax_errors += 1
            else:
                ast_status = f"skipped_non_python:{primary_lang or 'plain'}"

        tmpl = section_template_signature(answer)
        template_counts[tmpl] += 1
        overlap = keyword_overlap_score(question, answer)

        record_meta[rid] = {
            "id": rid,
            "category": rec.get("category", ""),
            "question": question[:140],
            "exactHash": exact_hash,
            "normHash": norm_hash,
            "astHash": ast_hash,
            "astStatus": ast_status,
            "sectionTemplate": tmpl,
            "questionOverlap": overlap,
        }

    # Build cluster summaries
    norm_sizes = {h: len(ids) for h, ids in norm_groups.items()}
    ast_sizes = {h: len(ids) for h, ids in ast_groups.items()}

    def summarize_groups(groups: dict[str, list[str]], limit: int = 15) -> list[dict[str, Any]]:
        ranked = sorted(groups.items(), key=lambda kv: (-len(kv[1]), kv[0]))
        return [
            {
                "hash": h,
                "count": len(ids),
                "sampleIds": ids[:5],
            }
            for h, ids in ranked[:limit]
            if len(ids) >= 2
        ]

    # Build prioritized review queue
    review_queue: list[dict[str, Any]] = []
    flagged_correction = 0
    flagged_review = 0
    low_relevance_count = 0

    for rid, meta in record_meta.items():
        if rid in REMEDIATED_RECORDS:
            continue
        norm_c = norm_sizes.get(meta["normHash"], 0) if meta["normHash"] else 0
        ast_c = ast_sizes.get(meta["astHash"], 0) if meta["astHash"] else 0
        cluster_size = max(norm_c, ast_c)
        low_rel = meta["questionOverlap"] < 0.25
        if low_rel:
            low_relevance_count += 1

        if cluster_size >= 10:
            status = "needs-correction"
            flagged_correction += 1
            cluster_id = f"ast-{meta['astHash']}" if ast_c >= norm_c and meta["astHash"] else f"norm-{meta['normHash']}"
        elif cluster_size >= 3 or low_rel:
            status = "needs-review"
            flagged_review += 1
            cluster_id = (
                f"ast-{meta['astHash']}"
                if ast_c >= 3 and meta["astHash"]
                else (f"norm-{meta['normHash']}" if norm_c >= 3 else "low-relevance")
            )
        else:
            continue

        review_queue.append(
            {
                "id": rid,
                "reviewStatus": status,
                "clusterId": cluster_id,
                "clusterSize": cluster_size,
                "questionOverlap": meta["questionOverlap"],
                "astStatus": meta["astStatus"],
                "category": meta["category"],
                "question": meta["question"],
            }
        )

    review_queue.sort(key=lambda r: (-r["clusterSize"], r["questionOverlap"], r["id"]))

    return {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "sourceFile": "src/data/json/data_architecture.json",
        "summary": {
            "totalRecords": len(records),
            "recordsWithCodeBlocks": records_with_code,
            "uniqueExactCodeHashes": len(exact_groups),
            "uniqueNormalizedCodeHashes": len(norm_groups),
            "uniquePythonAstHashes": len(ast_groups),
            "astParsedOk": ast_parsed_ok,
            "astSyntaxErrors": ast_syntax_errors,
            "recordsInNormalizedClustersGe10": sum(len(v) for v in norm_groups.values() if len(v) >= 10),
            "recordsInAstClustersGe10": sum(len(v) for v in ast_groups.values() if len(v) >= 10),
            "flaggedNeedsCorrection": flagged_correction,
            "flaggedNeedsReview": flagged_review,
            "lowQuestionRelevanceLt025": low_relevance_count,
            "remediatedVerified": len(REMEDIATED_RECORDS),
        },
        "topNormalizedClusters": summarize_groups(norm_groups, limit=15),
        "topAstClusters": summarize_groups(ast_groups, limit=15),
        "topSectionTemplates": [
            {"template": t, "count": c} for t, c in template_counts.most_common(10)
        ],
        "reviewQueueSample": review_queue[:250],
        "fullQueueCount": len(review_queue),
        "_recordStatuses": {r["id"]: (r["reviewStatus"], r["clusterId"], r["clusterSize"]) for r in review_queue},
    }


def apply_metadata_to_file(data_path: Path, analysis: dict[str, Any]) -> dict[str, int]:
    records = json.loads(data_path.read_text(encoding="utf-8"))
    statuses: dict[str, tuple[str, str, int]] = analysis["_recordStatuses"]
    counts = Counter()

    for rec in records:
        rid = str(rec.get("id", ""))
        if rid == "arch-p2-t25-010":
            answer = rec.get("answer", "")
            if OLD_DLQ_SNIPPET in answer:
                rec["answer"] = answer.replace(OLD_DLQ_SNIPPET, NEW_DLQ_SNIPPET, 1)
                counts["dlq_schema_fixed"] += 1

        if rid in REMEDIATED_RECORDS:
            for k, v in REMEDIATED_RECORDS[rid].items():
                rec[k] = v
            rec.pop("duplicationClusterId", None)
            counts["remediated_tagged"] += 1
        elif rid in statuses:
            status, cluster_id, cluster_size = statuses[rid]
            rec["reviewStatus"] = status
            rec["executionLevel"] = "untested"
            rec["duplicationClusterId"] = cluster_id
            if status == "needs-correction":
                rec["limitations"] = (
                    f"Flagged by automated duplication analysis (cluster {cluster_id}, "
                    f"{cluster_size} structurally similar records). Requires bespoke "
                    "technical rewrite and verification before production use."
                )
            elif "limitations" not in rec:
                rec["limitations"] = (
                    f"Flagged for engineering review ({cluster_id}); code snippet not "
                    "executed in automated CI."
                )
            counts[status] += 1

    # Atomic UTF-8 write
    fd, tmp_name = tempfile.mkstemp(prefix=".data_arch_", suffix=".json", dir=str(data_path.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(records, f, ensure_ascii=False, indent=2)
            f.write("\n")
        os.replace(tmp_name, data_path)
    except Exception:
        if os.path.exists(tmp_name):
            os.unlink(tmp_name)
        raise

    return dict(counts)


def main() -> int:
    parser = argparse.ArgumentParser(description="Analyze code duplication in data_architecture.json")
    parser.add_argument(
        "--input",
        type=Path,
        default=Path("src/data/json/data_architecture.json"),
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("reports/ecosystem-audit/content-review-queue.json"),
    )
    parser.add_argument(
        "--apply-metadata",
        action="store_true",
        help="Write backward-compatible reviewStatus/executionLevel/limitations metadata back to JSON",
    )
    args = parser.parse_args()

    records = json.loads(args.input.read_text(encoding="utf-8"))
    if not isinstance(records, list):
        print("ERROR: expected JSON array", file=sys.stderr)
        return 1

    # O(N) duplicate ID check
    seen_ids: set[str] = set()
    dup_ids: list[str] = []
    for rec in records:
        rid = str(rec.get("id", ""))
        if not rid or rid in seen_ids:
            dup_ids.append(rid)
        seen_ids.add(rid)
    if dup_ids:
        print(f"ERROR: duplicate/missing IDs found: {dup_ids[:10]}", file=sys.stderr)
        return 1

    analysis = analyze_records(records)
    applied_counts: dict[str, int] = {}
    if args.apply_metadata:
        applied_counts = apply_metadata_to_file(args.input, analysis)
        print("Applied metadata:", json.dumps(applied_counts))

    # Strip internal map before serializing report
    report = {k: v for k, v in analysis.items() if not k.startswith("_")}
    if applied_counts:
        report["appliedMetadataCounts"] = applied_counts

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report["summary"], indent=2))
    print(f"Wrote review queue to {args.output} ({report['fullQueueCount']} flagged records)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
