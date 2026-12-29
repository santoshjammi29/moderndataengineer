#!/usr/bin/env python3
"""SessionStart hook: inject compact ECC harness summary and active instincts (>= 0.7)."""
import json
import os
import sys

INSTINCTS_STORE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "instincts", "store.json")
MIN_CONFIDENCE = 0.7
MAX_INSTINCTS = 10


def load_active_instincts(store_path: str = INSTINCTS_STORE, min_conf: float = MIN_CONFIDENCE, limit: int = MAX_INSTINCTS):
    if not os.path.exists(store_path):
        return []
    try:
        with open(store_path, "r", encoding="utf-8") as f:
            data = json.load(f)
    except Exception:
        return []
    items = data.get("instincts", data if isinstance(data, list) else [])
    active = [i for i in items if isinstance(i, dict) and float(i.get("confidence", 0)) >= min_conf]
    active.sort(key=lambda i: (-float(i.get("confidence", 0)), -int(i.get("hits", 0)), str(i.get("id", ""))))
    return active[:limit]


def build_output(payload: dict) -> dict:
    active = load_active_instincts()
    lines = [
        "[ECC Harness Active — moderndataengineer]",
        "Gates: PreToolUse safety (no --no-verify, no public PDFs, secret scan, ask on deploy/R2 sync) | PostToolUse JSON check | Stop verify reminder.",
        "Verify commands: npm run content:validate | npm run typecheck | npm run lint | npm test | npm run check:no-pdfs",
    ]
    if active:
        lines.append(f"Active instincts (confidence >= {MIN_CONFIDENCE}, top {len(active)}):")
        for item in active:
            conf = float(item.get("confidence", 0))
            title = str(item.get("title", item.get("id", "")))
            action = str(item.get("action", "")).strip()
            lines.append(f"- [{conf:.2f}] {title}: {action}")
    return {
        "injectSteps": [
            {
                "systemMessage": {
                    "systemMessage": "\n".join(lines)
                }
            }
        ]
    }


def main():
    try:
        raw = sys.stdin.read()
        payload = json.loads(raw) if raw.strip() else {}
    except Exception:
        payload = {}
    print(json.dumps(build_output(payload)))


if __name__ == "__main__":
    main()
