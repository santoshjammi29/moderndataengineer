#!/usr/bin/env python3
"""PostToolUse hook: record edited file categories in artifact scratch dir and fast-check JSON syntax."""
import json
import os
import sys


def categorize_path(path: str) -> str:
    norm = path.replace("\\", "/")
    if "/src/data/json/" in norm and norm.endswith(".json"):
        return "json_content"
    if "/src/__tests__/" in norm or "/e2e/" in norm:
        return "tests"
    if "/src/" in norm and norm.endswith((".ts", ".tsx", ".css")):
        return "src_code"
    if "/workers/" in norm or norm.endswith(("next.config.ts", "wrangler.jsonc", "open-next.config.ts")):
        return "worker_or_config"
    if "/scripts/" in norm:
        return "scripts"
    return "other"


def state_file_for(payload: dict) -> str:
    artifact_dir = payload.get("artifactDirectoryPath") or ""
    if not artifact_dir:
        return ""
    scratch_dir = os.path.join(artifact_dir, "scratch")
    os.makedirs(scratch_dir, exist_ok=True)
    return os.path.join(scratch_dir, ".mde_harness_state.json")


def handle(payload: dict) -> dict:
    tool_call = payload.get("toolCall") or {}
    args = tool_call.get("args") or {}
    path = str(args.get("Path") or "")
    conv_id = str(payload.get("conversationId") or "default")
    if not path:
        return {}

    cat = categorize_path(path)
    state_path = state_file_for(payload)
    if state_path:
        try:
            state = {}
            if os.path.exists(state_path):
                with open(state_path, "r", encoding="utf-8") as f:
                    state = json.load(f)
            entry = state.get(conv_id) or {"categories": [], "jsonErrors": [], "reminded": False}
            cats = set(entry.get("categories", []))
            if cat != "other":
                cats.add(cat)
                entry["reminded"] = False
            entry["categories"] = sorted(cats)

            if cat == "json_content" and os.path.exists(path):
                try:
                    with open(path, "r", encoding="utf-8") as jf:
                        json.load(jf)
                    entry["jsonErrors"] = [e for e in entry.get("jsonErrors", []) if e != path]
                except Exception:
                    errs = set(entry.get("jsonErrors", []))
                    errs.add(path)
                    entry["jsonErrors"] = sorted(errs)

            state[conv_id] = entry
            tmp = state_path + ".tmp"
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump(state, f, indent=2)
            os.replace(tmp, state_path)
        except Exception:
            pass

    return {}


def main():
    try:
        raw = sys.stdin.read()
        payload = json.loads(raw) if raw.strip() else {}
    except Exception:
        print("{}")
        return
    print(json.dumps(handle(payload)))


if __name__ == "__main__":
    main()
