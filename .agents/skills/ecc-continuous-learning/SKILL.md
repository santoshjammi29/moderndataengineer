---
name: ecc-continuous-learning
description: Capture verified repo lessons as project-scoped ECC instincts (.agents/instincts/store.json) and promote repeated rules.
---

# ECC Continuous Learning (`moderndataengineer`)

Use `.agents/scripts/instincts.py` to persist verified lessons discovered in this repo:

- List active instincts: `python3 .agents/scripts/instincts.py list --min-confidence 0.7`
- Add a new lesson (starts at `0.5` unless strongly proven):
  `python3 .agents/scripts/instincts.py add --id <kebab-id> --title "<short rule>" --domain <content|ui|workers|testing|security|git|workflow> --trigger "<when>" --action "<what to do>" --confidence 0.5`
- Reinforce a lesson when it prevents a repeat mistake:
  `python3 .agents/scripts/instincts.py reinforce <id>`
- Weaken or prune stale lessons:
  `python3 .agents/scripts/instincts.py weaken <id>`
  `python3 .agents/scripts/instincts.py prune --below 0.35`
- Promote instincts at `>= 0.85` into permanent project rules/docs with `promote <id>`.
