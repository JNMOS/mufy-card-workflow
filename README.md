# MUFY Card Workflow

> A practical, battle-tested workflow for creating high-quality character cards on [MUFY](https://chat.mufy.ai/create) — covering templates, field mapping, browser automation, item image generation, and quality checks.

[中文文档](README.zh-CN.md) · [Quickstart](docs/quickstart.md) · [Field Reference](docs/field-reference.md) · [Workflow](docs/workflow.md) · [Troubleshooting](docs/troubleshooting.md)

## Why this project

MUFY's character card builder is powerful but has a steep learning curve:

- The official template file only supports **5 fields** — everything else (greeting, default perception, author's note, items, lorebook, regex) must be filled manually.
- JSON import only maps **3 fields** reliably (`name`, `description`, `first_mes`).
- Item images are mandatory but hard to generate consistently (models often produce garbage for Chinese prompts).

This repository consolidates a complete, verified workflow built from real testing (2026-08-06), so you can ship a card in hours instead of days.

## What's inside

```text
.
├── README.md                  # English overview
├── README.zh-CN.md            # 中文总览
├── docs/                      # Guides (workflow, fields, import mapping, items, troubleshooting)
├── templates/                 # Reusable card templates (TXT full / JSON / regex XML)
├── scripts/                   # Browser automation (CDP) + item image generator (ComfyUI)
├── examples/linwan/           # Original test card + sample item images
└── .github/workflows/         # CI: syntax validation for scripts and templates
```

## Key findings (verified by real tests)

| Topic | Finding |
|-------|---------|
| Official TXT template | 5 tags import reliably: 人设 / 逆境处理 / 情节设定 / 输出设定 / 样例对话&文风. Extended tags are **ignored** — put them in the manual paste section. |
| JSON import | Only `name`, `description`, `first_mes` map to the page. Everything else needs manual filling. |
| Regex XML import | Not recognized by MUFY's import. Create regex manually via the guided flow (target / replacement / output settings). |
| File uploads | Must use a **real click** (CDP `Input.dispatchMouseEvent`), then intercept `fileChooserOpened` and set files via `backendNodeId`. JS `click()` and direct `DOM.setFileInputFiles` do **not** work. |
| Item images | Use **English prompts** (`desc_en`) with a photorealistic model (e.g. Juggernaut-XL). Anime models often fail on object details. Always verify with a vision model before uploading. |

## Quick start

1. Read [docs/quickstart.md](docs/quickstart.md) for the 3 ways to build a card (manual / JSON import / automation).
2. Copy `templates/mufy-card-template-full.txt` and fill in the official 5 tags plus the manual paste section.
3. Follow [docs/workflow.md](docs/workflow.md) for the full production flow (requirements → outline → content → items → regex → QA).
4. Use `scripts/` for automation and [docs/item-images.md](docs/item-images.md) for item image generation.

## Requirements

- A MUFY account (https://chat.mufy.ai/create)
- Node.js ≥ 18 for CDP scripts
- Python 3.10+ with `requests`, `PyYAML`, `Pillow` for the item image generator
- (Optional) A local [ComfyUI](https://github.com/comfyanonymous/ComfyUI) instance for image generation
- (Optional) A Gemini API key via `vision.py` for image verification (bring your own script)

## Compliance & disclaimer

- **Platform terms**: browser automation may interact with a commercial platform. Use it only for your own workflow and make sure it complies with MUFY's terms of service and content policy.
- **Copyright**: this repository contains only original content and templates derived from public format information. The official MUFY documentation is **not** redistributed here — see [docs/mufy-platform-guide.md](docs/mufy-platform-guide.md) for a summary and links.
- **Content policy**: MUFY has strict content rules (no real-person impersonation, no copyrighted characters, no harmful content). See [docs/mufy-platform-guide.md](docs/mufy-platform-guide.md).

## Contributing

Found a field that maps differently? A new regex pattern that works? Open an issue or PR — see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
