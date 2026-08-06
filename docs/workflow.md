# Full Workflow

The verified end-to-end process for producing a MUFY card. Steps 1–5 are content work; steps 6–9 are automation; step 10 is QA and delivery.

## Step 1 — Requirements

Confirm with the client (or yourself) before writing anything:

1. Card type (单人卡 / 多人卡 / 模拟器 / 延伸卡)
2. Size expectation (token budget, item count)
3. Focus (romance / plot / worldbuilding / gameplay)
4. Source material (original / fan creation / existing card)
5. Content red lines (platform policy compliance)

## Step 2 — Outline

List every section before writing content:

- Character blocks (per character: name / gender / age / 逆境处理 / 人设)
- 开场设计 (greeting) with `<message>` / `<scenario>` / `<system>` syntax
- 默认认知 (default perception)
- 情节设定 (plot setting) with milestones and trigger events
- 输出设定 (output setting) — output format constraints
- 样例对话&文风 (sample dialogue & style)
- 物品栏 (items) — each item: name, description, image (mandatory), unlock condition, interactions
- 资料库 (lorebook) — max 5000 tokens; put output-format instructions first
- 全局美化 (beautification) and regex (optional)

## Step 3 — Content

Write the card with the official TXT template (`templates/mufy-card-template-full.txt`):

- Fill the 5 official tags. They import reliably.
- Put remaining fields in the manual paste section, labeled with the exact page field names.
- Keep each character's 人设 structured: 身份 / 外貌 / 音色 / 穿衣习惯 / 饮食偏好 / 兴趣爱好 / 性格 / 对{{user}}的情感.

## Step 4 — Item images

Follow `docs/item-images.md`:

1. Write `desc_en` English prompts (Chinese prompts fail on English-label models).
2. Generate with `scripts/mufy_item_images.py` against a local ComfyUI (photorealistic model preferred).
3. Verify each image with a vision model before uploading; reroll low matches with a new seed.

## Step 5 — Regex (optional)

Regex XML import is not recognized. Create regex manually:

1. 高级功能 → 正则创建 → 新建正则
2. Choose the 工具模式 / 代码组件 scenario
3. 目标字符: the AI output structure (use stable English tags, e.g. `<EnvironmentData>`)
4. The system generates a regex and extracts `$1/$2/$3`
5. 替换字符串: beautification code using `$1/$2/$3`
6. Test in the preview panel, then paste the 输出设定 instruction into the card's advanced settings

Two working regex examples (environment data + xianxia status bar) are referenced in `docs/troubleshooting.md`.

## Step 6 — Automation environment

```powershell
# Edge with remote debugging (local only!)
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
Start-Process -FilePath $edge -ArgumentList @('--remote-debugging-port=9223', '--user-data-dir=C:\Users\YOU\edge-debug-profile', '--no-first-run', '--no-default-browser-check', 'about:blank') -WindowStyle Hidden

# Check the MUFY tab
Invoke-WebRequest -Uri "http://127.0.0.1:9223/json/list" -UseBasicParsing | ConvertFrom-Json | Where-Object { $_.url -like "*mufy*" }
```

If the MUFY tab is not active: `http://127.0.0.1:9223/json/activate/<tab-id>`.

## Step 7 — Text fields

Locate fields by `name` attribute (see `docs/field-reference.md`). Fill React-controlled inputs with the native setter:

```js
const setVal = (el, val) => {
  const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, val);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
};
```

For multi-character cards, character blocks have no `name`; locate textareas by document order.

## Step 8 — Item image upload

```powershell
node scripts/cdp_item_upload.js "ws://127.0.0.1:9223/devtools/page/<tab-id>" <item-index> <image-path>
```

The script: locates the Nth item form → scrolls into view → **real-click** (CDP `Input.dispatchMouseEvent`) → intercepts `fileChooserOpened` → sets the file via `backendNodeId`.

Critical rules (from real testing):

- A real click is mandatory. JS `el.click()` does not open the file chooser.
- Direct `DOM.setFileInputFiles` silently does nothing.
- Check the `accept` attribute before locating a file input — wrong accept = image lands in the wrong place (e.g. avatar).
- React re-renders the DOM; locate + click + intercept must happen in one script session.
- Scroll into view first; clicking off-viewport coordinates silently fails.
- Already-uploaded images: clicking the thumbnail re-opens the chooser (replace).

## Step 9 — Item data / character data import/export

The items section and multi-character blocks expose 导入/导出 buttons (import/export item data, per-character data). Format is **not yet confirmed** — see `docs/troubleshooting.md` → open questions. Until confirmed, use the CDP flow.

## Step 10 — QA and delivery

1. Screenshot the page; verify with a vision model (fields landed, images match).
2. Check token counts in 情节设定 / 输出设定 / 样例对话&文风.
3. Preview-chat 10–20 varied prompts: identity questions, relationships, locations, events, daily scenarios.
4. Export the card (角色导出) or save a draft (暂存).
5. Deliver: exported card + TXT backup + item images + JSON.

## Known limits (verified)

- TXT import: only the 5 official tags land.
- JSON import: only `name` / `description` / `first_mes` land.
- Regex XML: not importable.
- Multi-character JSON: character block fields do not land.
