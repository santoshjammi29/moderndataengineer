#!/usr/bin/env python3
"""Project-scoped Continuous Learning (Instincts v2) CLI for moderndataengineer."""
import argparse
import datetime
import json
import os
import sys
import tempfile

DEFAULT_STORE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "instincts", "store.json")
MIN_CONF = 0.3
MAX_CONF = 0.9


def clamp_conf(value: float) -> float:
    return round(max(MIN_CONF, min(MAX_CONF, float(value))), 2)


def today_str() -> str:
    return datetime.date.today().isoformat()


def load_store(path: str) -> dict:
    if not os.path.exists(path):
        return {"version": 2, "scope": "project", "project": "moderndataengineer", "instincts": []}
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def save_store(path: str, data: dict) -> None:
    d = os.path.dirname(os.path.abspath(path))
    os.makedirs(d, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=d, suffix=".tmp")
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")
    os.replace(tmp, path)


def main(argv=None):
    parser = argparse.ArgumentParser(description="Manage project-scoped ECC instincts.")
    parser.add_argument("--store", default=DEFAULT_STORE, help="Path to instincts store.json")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_list = sub.add_parser("list")
    p_list.add_argument("--min-confidence", type=float, default=0.0)

    p_add = sub.add_parser("add")
    p_add.add_argument("--id", required=True)
    p_add.add_argument("--title", required=True)
    p_add.add_argument("--domain", default="workflow")
    p_add.add_argument("--trigger", required=True)
    p_add.add_argument("--action", required=True)
    p_add.add_argument("--confidence", type=float, default=0.5)

    p_re = sub.add_parser("reinforce")
    p_re.add_argument("id")
    p_re.add_argument("--delta", type=float, default=0.1)

    p_wk = sub.add_parser("weaken")
    p_wk.add_argument("id")
    p_wk.add_argument("--delta", type=float, default=0.1)

    p_pr = sub.add_parser("promote")
    p_pr.add_argument("id")

    p_prune = sub.add_parser("prune")
    p_prune.add_argument("--below", type=float, default=0.35)

    p_inj = sub.add_parser("inject")
    p_inj.add_argument("--min-confidence", type=float, default=0.7)
    p_inj.add_argument("--limit", type=int, default=10)

    args = parser.parse_args(argv)
    store = load_store(args.store)
    instincts = store.setdefault("instincts", [])

    if args.cmd == "list":
        filtered = [i for i in instincts if float(i.get("confidence", 0)) >= args.min_confidence]
        print(json.dumps(filtered, indent=2))
        return 0

    if args.cmd == "add":
        if any(i.get("id") == args.id for i in instincts):
            print(f"Instinct already exists: {args.id}", file=sys.stderr)
            return 1
        entry = {
            "id": args.id,
            "title": args.title,
            "domain": args.domain,
            "trigger": args.trigger,
            "action": args.action,
            "confidence": clamp_conf(args.confidence),
            "hits": 1,
            "scope": "project",
            "promoted": False,
            "createdAt": today_str(),
            "updatedAt": today_str(),
        }
        instincts.append(entry)
        save_store(args.store, store)
        print(json.dumps(entry, indent=2))
        return 0

    if args.cmd in ("reinforce", "weaken", "promote"):
        for item in instincts:
            if item.get("id") == args.id:
                if args.cmd == "reinforce":
                    item["confidence"] = clamp_conf(float(item.get("confidence", 0.5)) + args.delta)
                    item["hits"] = int(item.get("hits", 0)) + 1
                elif args.cmd == "weaken":
                    item["confidence"] = clamp_conf(float(item.get("confidence", 0.5)) - args.delta)
                elif args.cmd == "promote":
                    item["promoted"] = True
                item["updatedAt"] = today_str()
                save_store(args.store, store)
                print(json.dumps(item, indent=2))
                return 0
        print(f"Instinct not found: {args.id}", file=sys.stderr)
        return 1

    if args.cmd == "prune":
        before = len(instincts)
        store["instincts"] = [i for i in instincts if float(i.get("confidence", 0)) >= args.below]
        removed = before - len(store["instincts"])
        save_store(args.store, store)
        print(json.dumps({"removed": removed, "remaining": len(store["instincts"])}))
        return 0

    if args.cmd == "inject":
        active = [i for i in instincts if float(i.get("confidence", 0)) >= args.min_confidence]
        active.sort(key=lambda i: (-float(i.get("confidence", 0)), -int(i.get("hits", 0)), str(i.get("id", ""))))
        print(json.dumps(active[: args.limit], indent=2))
        return 0

    return 1


if __name__ == "__main__":
    raise SystemExit(main())
