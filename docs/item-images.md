# Item Image Generation

MUFY item images are **mandatory** (物品图片 必填). This guide is the stable, verified process.

## Why English prompts

ComfyUI models are trained on English tags. Chinese prompts produce garbage:

- NoobAI turned a "深蓝色旧伞" (dark blue umbrella) into a blue sphere
- Coffee became a mug, sugar became a single object

Photorealistic models (Juggernaut-XL) understand "object + details" far better than anime models.

## Prompt rules

Structure: `subject + material + color + state/details + environment`

```json
[
  {
    "name": "Old umbrella",
    "desc": "深蓝色旧伞，雨天借给常客",
    "desc_en": "a closed dark blue umbrella, slightly rusted metal frame, handle wrapped with tape"
  },
  {
    "name": "Hot coffee",
    "desc": "便利店热咖啡",
    "desc_en": "a paper cup of freshly brewed hot coffee with steam rising, cute cat logo on the cup"
  }
]
```

Write the noun subject first, then modifiers. Realistic details (rust, tape, steam) boost match quality.

## Models

| Model | Use for | Notes |
|-------|---------|-------|
| Juggernaut-XL v9 | **Item images (default)** | most stable for object + details |
| NoobAI-XL | anime characters/scenes | items tend to abstractify |
| Illustrious-XL | anime characters/scenes | same caveat |

Preset parameters (steps / cfg / sampler / scheduler) are built into `scripts/mufy_item_images.py`.

## Generate

```bash
# basic
python scripts/mufy_item_images.py items.json --out items_out --ckpt Juggernaut-XL_v9_RunDiffusionPhoto_v2.safetensors --style "product photography, studio lighting"

# with automatic Gemini verification (rerolls low matches with a new seed)
python scripts/mufy_item_images.py items.json --out items_out --ckpt Juggernaut-XL_v9_RunDiffusionPhoto_v2.safetensors --verify
```

Requires a local ComfyUI at `127.0.0.1:8188`.

## Verify before upload

```bash
python path/to/vision.py items_out/*.png --prompt "逐张判断与描述的匹配度"
```

| Verdict | Action |
|---------|--------|
| High match (subject/color/state correct) | upload |
| Medium (subject ok, details off) | reroll with a new seed 1–2 times |
| Low (object wrong) | fix `desc_en` first, then reroll |

Never blind-upload. 4 out of 5 versions were wrong in the original test run.

## Upload checklist

- File names match item names (the script prints a name → file list).
- After upload, screenshot and verify thumbnails with a vision model (avoid wrong placement — see `docs/troubleshooting.md`).
- Every item needs an image; the button says 选择图片（必填）.

## Iteration tips

- Keep multiple version directories (v1/v2/v3…) and pick the best.
- Sample outputs ship in `examples/linwan/` (candy, old umbrella, hot coffee).
