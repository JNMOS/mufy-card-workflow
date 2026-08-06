# Security Policy

## Reporting a vulnerability

This project's scripts run locally against your own browser (CDP) and optionally a local ComfyUI instance. The main security considerations are:

- **CDP port exposure**: `--remote-debugging-port=9223` opens a debugging endpoint. Never expose it to the network; keep it bound to localhost (`127.0.0.1`).
- **Sensitive data**: the automation scripts may touch logged-in sessions. Do not commit credentials, tokens, or session cookies.
- **Third-party services**: `vision.py` and ComfyUI are bring-your-own; follow their own security guidance.

If you find a security issue (e.g., a script that could leak data or allow remote code execution), please report it privately by opening a GitHub issue with the `security` label and **do not** include sensitive details in the public description. Include:

- Affected script and version
- Reproduction steps
- Impact description

We aim to respond within 7 days.

## Supported versions

Only the current `main` branch is supported.
