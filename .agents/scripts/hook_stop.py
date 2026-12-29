#!/usr/bin/env python3
"""Stop hook: send at most one verification reminder per edit batch when code/content was modified."""
import json
import os
import sys


def handle(payload: dict) -> dict:
    if payload.get("continuationActive"):
        return {}
    if payload.get("terminationReason") != "NO_TOOL_CALL":
        return {}

    artifact_dir = payload.get("artifactDirectoryPath") or ""
    if not artifact_dir:
        return {}
    state_path = os.path.join(artifact_dir, "scratch", ".mde_harness_state.json")
    if not os.path.exists(state_path):
        return {}

    conv_id = str(payload.get("conversationId") or "default")
    try:
        with open(state_path, "r", encoding="utf-8") as f:
            state = json.load(f)
    except Exception:
        return {}

    entry = state.get(conv_id)
    if not entry or entry.get("reminded"):
        return {}

    categories = set(entry.get("categories", []))
    json_errors = entry.get("jsonErrors", [])
    cmds = []
    if json_errors:
        cmds.append(f"Fix malformed JSON in: {', '.join(json_errors)}")
    if "json_content" in categories:
        cmds.append("npm run content:validate")
    if "src_code" in categories or "worker_or_config" in categories:
        cmds.append("npm run typecheck && npm run lint")
    if not cmds:
        return {}

    entry["reminded"] = True
    state[conv_id] = entry
    try:
        tmp = state_path + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(state, f, indent=2)
        os.replace(tmp, state_path)
    except Exception:
        pass

    return {
        "decision": "continue",
        "reason": "[ECC Verify Gate] Files were edited in this turn. Before finishing, ensure you ran: " + " | ".join(cmds),
    }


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
