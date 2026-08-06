# Lin Wan — Original Test Card

An original (架空) character card used to verify MUFY's import behavior. Safe to publish and reuse as a starting point.

## Files

| File | Purpose |
|------|---------|
| `linwan-card.json` | TavernAI V2 JSON — verifies JSON import (name/description/first_mes land) |
| `linwan-card.txt` | Full TXT template — official 5 tags + manual paste section |
| `linwan-regex-environment.xml` | Regex config (environment data) — XML is **not** recognized by import; use the guided flow |
| `linwan-probe-all-fields.json` | Probe card — 探测- prefixed fields to discover MUFY's internal field names |
| `item-*.png` | Sample item images (ComfyUI, Juggernaut-XL, English prompts) |

## Character

- Name: 林晚 (Lin Wan)
- Setting: night-shift clerk at 夜猫便利 (a 24h convenience store) in the fictional rainy city 云港市
- Personality: lazy-tongued, soft-hearted, cat-like

## How to test

1. Import `linwan-card.json` and `linwan-card.txt` into two cards.
2. Check which fields landed (expect: JSON → 名称/人设/开场设计; TXT → official 5 tags only).
3. Import the probe JSON and report which 探测- fields land (open an issue with the results).
4. Try importing the regex XML (expect: failure) and then create the same regex manually.

## Image prompts (for reproduction)

| Item | `desc_en` |
|------|-----------|
| candy | a small paper bag of colorful candy, soft lighting |
| old umbrella | a closed dark blue umbrella, slightly rusted metal frame, handle wrapped with tape |
| hot coffee | a paper cup of freshly brewed hot coffee with steam rising, cute cat logo on the cup |
