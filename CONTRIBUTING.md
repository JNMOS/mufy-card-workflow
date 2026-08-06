# Contributing to MUFY Card Workflow

Thanks for helping make this workflow better! Here's how to contribute.

## What we're looking for

- **Field mapping updates**: MUFY's page may change; if you verify a new or different mapping, share it.
- **Working regex patterns**: tested regex that stabilizes output or beautifies chat UI.
- **Automation improvements**: better CDP scripts, more reliable selectors, or new workflows.
- **Documentation fixes**: clearer guides, missing steps, or better examples.
- **Item image prompts**: `desc_en` templates that work well across models.

## How to contribute

### Report an issue

Use the issue templates in `.github/ISSUE_TEMPLATE/`. Include:

- MUFY page version / date tested
- Steps to reproduce
- Expected vs actual behavior
- Any screenshots or field dumps

### Submit a pull request

1. Fork the repository and create a branch (`codex/your-change` or your own prefix).
2. Keep changes focused; one logical change per PR.
3. If you change a script, make sure it still passes the CI syntax checks (`node --check`, `python -m py_compile`).
4. Update the relevant docs if behavior changes.
5. Open the PR with a clear description and link any related issue.

## Style notes

- Scripts stay dependency-light: plain Node.js (no npm packages) and standard library Python where possible.
- Docs: keep English in `README.md` and `docs/*.md`; keep Chinese in `README.zh-CN.md`; add notes in both languages only when the English docs point to Chinese-specific content.
- Never add copyrighted material (e.g., MUFY official docs, fan-art of licensed characters). Link instead.

## Code of conduct

Be respectful. This project is about sharing a workflow, not about policing how people use it — but keep contributions legal, non-malicious, and platform-compliant.

## Questions

Open an issue with the `question` label, or start a discussion.
