#!/usr/bin/env bash
# Install local git hooks (gitleaks + large-file guard). Safe to re-run; never fails the caller.
# Usage: bash scripts/install-hooks.sh        (also wired to `npm run prepare` where applicable)
set -u
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:$PATH"
root="$(git rev-parse --show-toplevel 2>/dev/null)" || { echo "[hooks] not a git checkout, skipping"; exit 0; }
cd "$root" || exit 0

if command -v pre-commit >/dev/null 2>&1; then PC=pre-commit
elif [ -x .venv/bin/pre-commit ]; then PC=.venv/bin/pre-commit
else PC=""; fi

if [ -n "$PC" ] && [ -f .pre-commit-config.yaml ]; then
  "$PC" install --install-hooks >/dev/null 2>&1 && { echo "[hooks] pre-commit hook installed via $PC"; exit 0; }
fi

# Fallback: native pre-commit hook (works without Python pre-commit).
hook=".git/hooks/pre-commit"
[ -d .git/hooks ] || exit 0
cat > "$hook" <<'HOOK'
#!/usr/bin/env bash
# Managed by scripts/install-hooks.sh
set -u
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:$PATH"
if command -v gitleaks >/dev/null 2>&1; then
  if gitleaks git --help >/dev/null 2>&1; then
    gitleaks git --pre-commit --staged --redact -v || {
      echo "gitleaks blocked this commit (use a reviewed allowlist entry for false positives)"; exit 1; }
  else
    gitleaks protect --staged --redact -v || {
      echo "gitleaks blocked this commit (use a reviewed allowlist entry for false positives)"; exit 1; }
  fi
else
  echo "[hook] gitleaks not installed; install it (brew install gitleaks) - CI will still scan"
fi
max=$((2500*1024))
while IFS= read -r -d '' f; do
  case "$f" in
    src/data/json/*.json) continue ;;
  esac
  size="$(git cat-file -s ":$f" 2>/dev/null || echo 0)"
  if [ "$size" -gt "$max" ]; then
    echo "[hook] $f ($size bytes) exceeds 2500kb; use release assets or LFS"
    exit 1
  fi
done < <(git diff --cached --name-only -z --diff-filter=AM)
exit 0
HOOK
chmod +x "$hook"
echo "[hooks] native pre-commit hook installed (gitleaks + size guard)"

prepush=".git/hooks/pre-push"
cat > "$prepush" <<'PREPUSH'
#!/usr/bin/env bash
# Managed by scripts/install-hooks.sh
set -euo pipefail
echo "[pre-push] Running lint, typecheck, content:validate, test, and check:no-pdfs..."
npm run lint && npm run typecheck && npm run content:validate && npm test && npm run check:no-pdfs
PREPUSH
chmod +x "$prepush"
echo "[hooks] native pre-push hook installed (lint + typecheck + content:validate + test + check:no-pdfs)"
