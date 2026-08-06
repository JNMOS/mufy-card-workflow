# Troubleshooting & Known Issues

Every item below was hit in real testing (2026-08-06) and fixed or documented.

## File uploads

### File chooser does not open with JS click()

- **Symptom**: `el.click()` triggers the button but no chooser appears; CDP never sees `fileChooserOpened`.
- **Cause**: MUFY requires a trusted user gesture (`isTrusted` event).
- **Fix**: real click via CDP `Input.dispatchMouseEvent` (mousePressed + mouseReleased), then intercept.

### DOM.setFileInputFiles silently does nothing

- **Symptom**: command returns success but `input.files` stays empty.
- **Fix**: enable `Page.setInterceptFileChooserDialog`, wait for `Page.fileChooserOpened`, then call `DOM.setFileInputFiles` with the event's `backendNodeId`.

### Image uploaded to the wrong place (e.g. avatar)

- **Symptom**: item image triggered the avatar crop dialog.
- **Cause**: multiple file inputs; locating by index hit the wrong one.
- **Fix**: always read the `accept` attribute. Item images are `.png/.jpg`; item data import is `.json/.txt`; lorebook is `.docx/.txt/.md`.

### Element not found after a previous operation

- **Cause**: React re-rendered the DOM; manually-added ids are gone.
- **Fix**: locate + click + intercept inside one script session (see `scripts/cdp_item_upload.js`).

### Click does nothing (no error)

- **Cause**: element is outside the viewport; off-viewport coordinates silently fail.
- **Fix**: `scrollIntoView({block:'center'})`, wait ~800ms, then read coordinates.

### Input files get cleared after setting

- **Symptom**: after `el.files = dt.files` + change event, the input is emptied.
- **Cause**: React upload components clear the input to allow re-selection. The file was already read/uploaded.
- **Conclusion**: success. Don't chase the empty state.

## Text fields

### Fields not filling

- Use the native value setter + `input`/`change` events (React controlled components). Plain `el.value = x` won't commit.
- Field names: `name`, `introduction`, `greeting`, `defaultPerception`, `authorNote`, `authorNoteTitle`, `beautification`, `codeRenderContent`, `plotSetting`, `outputSetting`, `styleSamples`.
- Multi-character blocks have no `name`; use document order of textareas.

## Item images

### Garbage images

- Chinese prompts on English-label models → nonsense (umbrella became a sphere).
- Anime models struggle with object details.
- Fix: English `desc_en` + photorealistic model + vision-model verification (`docs/item-images.md`).

## Import / export

### TXT extended tags ignored

Only the 5 official tags land. Extended tags (开场设计/默认认知/作者的话…) go to the manual paste section.

### JSON partial import

Only `name` / `description` / `first_mes` land. See `docs/json-import-mapping.md`.

### Regex XML not recognized

Create regex via the guided flow (新建正则 → 工具模式/代码组件 → 目标字符/替换字符串/输出设定). Two known-good regex examples:

- 环境数据 (environment data): matches `<EnvironmentData>` with Time/Location/Weather/Mood
- 仙侠状态栏 (xianxia status bar): matches `<StatusBar>` with Cultivation/Mood

## Open questions (unverified)

| Question | Status | How to verify |
|----------|--------|---------------|
| Which 探测- fields land from the probe JSON? | pending | import `examples/linwan/linwan-probe-all-fields.json`, check each field |
| What format does regex 选择导入 accept? | pending | export an existing regex, analyze the file |
| Item count limit | pending | 4 verified; add more until capped |
| 物品数据 / 角色数据 import/export format | pending | export sample data, analyze |
| 小剧场 DOM name | pending | DOM dump the 小剧场 textarea |
| Single-card vs multi-card DOM differences | pending | DOM dump in single-card mode |
| 模拟器 / 延伸卡 page structure | pending | DOM dump after switching tool type |
| Lorebook learning behavior | pending | test-chat after lorebook upload |

Feel free to open a PR or issue when you verify any of these — see `CONTRIBUTING.md`.
