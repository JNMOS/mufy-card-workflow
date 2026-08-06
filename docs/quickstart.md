# Quickstart

There are three ways to build a MUFY card. Pick one based on your situation.

## Path A — Manual (recommended for most creators)

1. Open https://chat.mufy.ai/create and pick a card type: 单人卡 (single), 多人卡 (multi), 模拟器 (simulator), or 延伸卡 (extension).
2. Download the official template (模版下载) or copy `templates/mufy-card-template-full.txt`.
3. Fill the **5 official tags** (they import reliably):

   - `<人设>` character setting
   - `<逆境处理>` handling adversity
   - `<情节设定>` plot setting
   - `<输出设定>` output setting
   - `<样例对话&文风>` sample dialogue & style

4. Everything else goes into the **manual paste section** at the bottom of the template: 开场设计 (greeting), 默认认知 (default perception), 作者的话 (author's note), 物品栏 (items), 资料库 (lorebook), 全局美化 (beautification), regex.
5. Upload the TXT via 文件导入 (file import). Verify each field landed.
6. Add item images (see `docs/item-images.md`) and create regex (see `docs/field-reference.md` → regex section).
7. Test-chat in the preview area, then create the card (创建角色).

## Path B — JSON import (fast, but partial)

1. Prepare a TavernAI V2 JSON with at least `name`, `description`, `first_mes`.
2. Import via 文件导入. **Only these 3 fields land** (verified). Everything else must be filled manually.
3. See `docs/json-import-mapping.md` for the full mapping table and the probe card approach.

## Path C — Browser automation (for power users)

1. Start Edge with remote debugging:

   ```powershell
   $edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
   Start-Process -FilePath $edge -ArgumentList @('--remote-debugging-port=9223', '--user-data-dir=C:\Users\YOU\edge-debug-profile', '--no-first-run', '--no-default-browser-check', 'about:blank') -WindowStyle Hidden
   ```

2. Open the create page and log in.
3. Fill text fields via CDP (React native setter + input/change events). See `scripts/cdp_*.js` and `docs/workflow.md`.
4. Upload item images with `scripts/cdp_item_upload.js`.
5. Verify with a screenshot + vision model.

> ⚠️ Automation interacts with a commercial platform. Use it only for your own workflow and check MUFY's terms of service.

## After the card is created

- Check token counts (情节/输出/样例 fields) to keep the card cheap to run.
- Test with 10–20 varied prompts (identity, relationships, locations, events, daily chat).
- Keep a local backup: TXT template + item images + JSON.
