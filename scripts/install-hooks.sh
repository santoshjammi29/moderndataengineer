#!/usr/bin/env bash
# Install local git hooks (gitleaks + large-file guard). Safe to re-run; never fails the caller.
# Usage: bash scripts/install-hooks.sh        (also wired to `npm run prepare` where applicable)
set -u
root="$(git rev-parse --show-toplevel 2>/dev/null)" || { echo "[hooks] not a git checkout, skipping"; exit 0; }
cd "$root" || exit 0

if command -v pre-commit >/dev/null 2>&1; then PC=pre-commit
elif [ -x .venv/bin/pre-commit ]; then PC=.venv/bin/pre-commit
else PC=""; fi

if [ -n "$PC" ] && [ -f .pre-commit-config.yaml ]; then
  "$PC" install --install-hooks >/dev/null 2>&1 && { echo "[hooks] pre-commit hook installed via $PC"; exit 0; }
fi

# Fallback: minimal native hook (works without pre-commit).
hook=".git/hooks/pre-commit"
[ -d .git/hooks ] || exit 0
cat > "$hook" <<'HOOK'
#!/usr/bin/env bash
# Managed by scripts/install-hooks.sh
if command -v gitleaks >/dev/null 2>&1; then
  gitleaks git --pre-commit --staged --redact -v || gitleaks protect --staged --redact -v || {
    echo "gitleaks blocked this commit (use a reviewed allowlist entry for false positives)"; exit 1; }
else
  echo "[hook] gitleaks not installed; install it (brew install gitleaks) - CI will still scan"
fi
max=$((2500*1024))
for f in $(git diff --cached --name-only --diff-filter=AM); do
  [ -f "$f" ] && [ "$(wc -c <"$f")" -gt "$max" ] && { echo "[hook] $f exceeds 2500kb; use release assets or LFS"; exit 1; }
done
exit 0
HOOK
chmod +x "$hook"
echo "[hooks] native pre-commit hook installed (gitleaks + size guard)"
