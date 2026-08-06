# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-08-06

Initial release, based on verified testing from 2026-08-06.

### Added

- Official TXT template analysis: 5 importable tags; extended tags go to the manual paste section
- JSON import mapping: confirmed `name` / `description` / `first_mes`; others manual
- Regex XML import finding: not recognized by MUFY; guided manual creation flow documented
- CDP browser automation scripts (`scripts/cdp_*.js`) for text fill and item image upload
- Item image generator (`scripts/mufy_item_images.py`) with `desc_en` English prompts and optional Gemini verification (`--verify`)
- Field reference, workflow guide, quickstart, item-image guide, and troubleshooting docs
- Original example card (Lin Wan) in `examples/linwan/`
- CI workflow for syntax validation
