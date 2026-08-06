# MUFY Create Page — Field Reference

Verified 2026-08-06 against https://chat.mufy.ai/create (multi-character mode; single-character shares most fields).

## Card types (top-left selector)

| Tool | Description |
|------|-------------|
| 单人卡 | Single character card |
| 多人卡 | Multi-character card |
| 模拟器 | Plot simulator (viewer/overseer playstyle) |
| 延伸卡 | Extension of an existing character |

## Top bar

| Element | Purpose |
|---------|---------|
| 模版下载 | Download official template TXT (5 tags) |
| 文件导入 | Import JSON (TavernAI) or MUFY template TXT |
| 角色导出 | Export current character |
| 创作引导文档 | Official creation guide link |

## Character info (card profile)

| Page field | DOM `name` | Type | Notes |
|------------|-----------|------|-------|
| 名称 | `name` | input | Display name |
| 性别 | - | select | 女性/男性/全性别/非二元性别/人外 |
| 内容类型 | - | radio | 原创 / 自设 / 同人 |
| 是否为 AI | - | checkbox | single-card mode |
| 是否开启摄像头 | `enableCamera` | checkbox | multi-card setting |
| 角色图片 | - | file | 9:16 or 3:4 recommended; crops to 1:1 avatar; `accept` is image format |
| 角色标签 | - | input | max 6, no punctuation |
| 角色介绍 | `introduction` | textarea | not part of inference, display only |
| 角色可见性 | - | select | 公开 / 私密 / 限制 |

## Character settings (multi-card: one block per character)

| Page field | Notes |
|------------|-------|
| 角色名称 | per-character name input (no `name` attr) |
| 性别 | per-character select |
| 年龄 | per-character input |
| 逆境处理 | per-character textarea |
| 人设 | per-character textarea; official sample: 【{{char}}设定】身份/外貌/音色/穿衣习惯/饮食偏好/兴趣爱好/性格/对{{user}}的情感 |
| 设置为次要角色 | checkbox |
| 增加角色 | add another character |

Per-character 导入角色数据 / 导出角色数据 buttons exist (format unconfirmed).

## Character appearance (multi-card)

- 出场规则: 顺序 (in order) / 随机 (random)
- 出场顺序: drag to reorder

## Global beautification

| Page field | DOM `name` | Notes |
|------------|-----------|-------|
| 全局美化代码 | `beautification` | CSS / UI beautification |
| 代码渲染 | `codeRenderContent` | wrap HTML in ```html, SVG in ```svg; avoid inline JS |
| 美化模版 | - | official beautification templates |
| 导出引继码 | - | migration code to move the card to another account |
| 使用引继码 | - | import via migration code |

## Greeting / perception / author's note

| Page field | DOM `name` | Notes |
|------------|-----------|-------|
| 小剧场 | - | side scenes; DOM name unconfirmed |
| 开场设计 | `greeting` | `<message>` / `<scenario>` / `<system>` syntax; token count shown |
| 默认认知 | `defaultPerception` | player default perception; overridden by Mask |
| 作者的话标题 | `authorNoteTitle` | display prefix, e.g. 厨子の厨艺分享： |
| 作者的话内容 | `authorNote` | play instructions + recommended model |

## Advanced settings (click 高级设置 - 更多设定、背景等 to expand)

| Page field | DOM `name` | Notes |
|------------|-----------|-------|
| 情节设定 | `plotSetting` | plot engine; token count |
| 输出设定 | `outputSetting` | output format constraints; token count |
| 样例对话&文风 | `styleSamples` | narration rules + examples; token count |
| 物品栏 | - | item name input (placeholder 输入物品名称（必填）) + description textarea (描述物品的特征) + image (mandatory) + interactions; unlock: 初始不展示 / 达到轮次后解锁 / 达到条件后解锁; 增加物品 adds more (4+ verified) |
| 物品数据 | - | 导入物品数据 / 导出物品数据 buttons (format unconfirmed) |
| 资料库(背景&世界观) | - | 5000-token learning limit; output-format instructions work better at the top; upload input `accept` is .docx/.txt/.md |

## Regex creation

Entry: 高级功能 → 正则创建 (text filtering, stable beautification).

Page buttons: 新建正则 / 选择导入 / 选择导出. Each regex has an enable toggle, name, expression, and 目标字符/替换字符串 (tool-mode / code-component scenario).

Known: XML file import is not recognized. Use the guided manual flow (see `docs/workflow.md` Step 5).

## Bottom

重置 (reset) / 草稿箱 (drafts) / 暂存 (save draft) / 创建角色 (create). Preview area: 开始聊天, 清空对话, model selector (e.g. MUMU-1.5).

## Verified conclusions

1. Official TXT: only the 5 tags (人设 / 逆境处理 / 情节设定 / 输出设定 / 样例对话&文风) land.
2. All other fields (greeting, perception, author's note, items, lorebook, beautification, code render, regex) need manual filling.
3. JSON import: only `name` / `description` / `first_mes` land.
4. Regex XML: not importable; use the guided flow.
5. Item image inputs are created dynamically when clicking 选择图片 — not in the static DOM; always check `accept`.
