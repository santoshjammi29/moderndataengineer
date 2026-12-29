#!/usr/bin/env python3
"""PreToolUse hook (AgentShield-style): gate destructive commands, public PDFs, secrets, and prod deploys."""
import json
import re
import sys

DENY_COMMAND_PATTERNS = [
    (re.compile(r"\bgit\s+(?:commit|push)\b.*--no-verify\b"), "Bypassing git hooks with --no-verify is blocked by ECC harness."),
    (re.compile(r"\brm\s+-[a-zA-Z]*r[a-zA-Z]*f[a-zA-Z]*\s+(/|\.(?:\s|$))"), "Destructive rm -rf on root or current directory is blocked."),
    (re.compile(r"\bgit\s+push\b.*(?:--force(?!-with-lease)|-f\b).*\b(?:main|master)\b"), "Force-pushing to main/master is blocked."),
    (re.compile(r"\bgit\s+reset\s+--hard\b"), "git reset --hard is blocked; use git stash or a backup branch instead."),
    (re.compile(r"\b(?:curl|wget)\b.*\|\s*(?:sh|bash|zsh)\b"), "Piping remote scripts directly into a shell is blocked."),
]

ASK_COMMAND_PATTERNS = [
    (re.compile(r"\bnpm\s+run\s+(?:deploy|deploy:cf|deploy:quick|deploy:code|deploy:all|deploy:customer-dispatcher|deploy:dispatcher)\b"), "Production deployment requires explicit confirmation."),
    (re.compile(r"\b(?:wrangler|opennextjs-cloudflare)\s+deploy\b"), "Cloudflare Worker deployment requires explicit confirmation."),
    (re.compile(r"\bnpm\s+run\s+r2:sync:remote(?::force)?\b"), "Remote R2 sync modifies production artifacts and requires confirmation."),
    (re.compile(r"\bnpm\s+run\s+cf:purge-cache\b"), "Production Cloudflare cache purge requires confirmation."),
]

SECRET_PATTERNS = [
    (re.compile(r"\bsk[-_]live[-_][A-Za-z0-9]{16,}"), "live API secret key"),
    (re.compile(r"\bAKIA[0-9A-Z]{16}\b"), "AWS access key ID"),
    (re.compile(r"\bghp_[A-Za-z0-9]{36}\b"), "GitHub personal access token"),
    (re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----"), "private key block"),
]


def evaluate(payload: dict) -> dict:
    tool_call = payload.get("toolCall") or {}
    name = str(tool_call.get("name") or "")
    args = tool_call.get("args") or {}

    if name == "run_command":
        cmd = str(args.get("CommandLine") or "")
        for pat, reason in DENY_COMMAND_PATTERNS:
            if pat.search(cmd):
                return {"decision": "deny", "reason": reason}
        for pat, reason in ASK_COMMAND_PATTERNS:
            if pat.search(cmd):
                return {"decision": "ask", "reason": reason}
        return {"decision": "allow"}

    if name in ("write_file", "edit_file"):
        path = str(args.get("Path") or "").replace("\\", "/")
        if re.search(r"/public/.*\.pdf$", path, re.IGNORECASE):
            return {
                "decision": "deny",
                "reason": "Writing PDFs directly into public/ is blocked; store PDFs in docs/pdf/ and sync to R2.",
            }
        # Collect written text without ever echoing secret values
        text_parts = []
        if "Content" in args and args["Content"] is not None:
            text_parts.append(str(args["Content"]))
        if "Replacement" in args and args["Replacement"] is not None:
            text_parts.append(str(args["Replacement"]))
        for edit in args.get("Edits") or []:
            if isinstance(edit, dict) and edit.get("Replacement") is not None:
                text_parts.append(str(edit["Replacement"]))
        blob = "\n".join(text_parts)
        for pat, label in SECRET_PATTERNS:
            if pat.search(blob):
                return {
                    "decision": "deny",
                    "reason": f"Potential hardcoded secret detected ({label}). Store credentials in environment variables instead.",
                }
        return {"decision": "allow"}

    return {"decision": "allow"}


def main():
    try:
        raw = sys.stdin.read()
        payload = json.loads(raw) if raw.strip() else {}
    except Exception:
        print(json.dumps({"decision": "allow"}))
        return
    print(json.dumps(evaluate(payload)))


if __name__ == "__main__":
    main()
