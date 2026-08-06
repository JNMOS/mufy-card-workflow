# MUFY Platform Guide (summary)

This is an **original summary** of MUFY's public creation documentation, verified against the live platform. The official docs are not redistributed here; use the links and the in-page 创作引导文档 for the authoritative version.

## Official documentation

- MUFY create page: https://chat.mufy.ai/create
- In-page guide: 创作引导文档 link on the create page (covers 建卡 / 正则 / 全局美化)
- Official template: download 模版下载 from the create page (TXT, 5 tags)

## Content policy (red lines)

MUFY is an AI chat creation community. Content must stay legal and within platform guidelines. Key banned categories (from the official policy):

- Real-person impersonation (politicians, celebrities, public figures)
- Copyrighted characters and brands (fan cards must be clearly 架空 / transformative and follow the platform rules)
- Illegal acts, crime instructions, terrorism, weapons
- Suicide/self-harm, eating disorders, substance abuse
- Pornography, sexual services, minors in sexual content
- Gambling, financial fraud, piracy/cracking
- Political impersonation, sensitive sovereignty issues
- Real historical tragedies and real crime victims
- Malicious content against real people (doxxing, harassment)

Fictional creations are allowed; harmful real-world guidance is not. Mark fan/transformed works appropriately (e.g. the 同人 tag) and use fictional settings.

## Creator doc key points (verified or summarized)

### 建卡 (card creation)

- Card types: 单人卡 / 多人卡 / 模拟器 / 延伸卡
- 人设 official sample structure: 【{{char}}设定】身份 / 外貌 / 音色 / 穿衣习惯 / 饮食偏好 / 兴趣爱好 / 性格 / 对{{user}}的情感
- 开场设计 syntax: `<message>` (dialogue bubble), `<scenario>` (scene), `<system>` (system instruction)
- 默认认知 is overridden by Mask
- 资料库: 5000-token learning limit; AI needs time to learn; put output-format instructions first

### 正则 (regex)

- Purpose: text filtering + stable beautification injection
- Tool-mode / code-component scenario: 目标字符 (target structure) → auto-generated regex with `$1/$2/$3` → 替换字符串 (beautified replacement) → output instruction into 输出设定
- Management page supports 选择导入/选择导出 (format unconfirmed)

### 全局美化 (global beautification)

- CSS/UI beautification via the 美化模版 gallery or custom CSS
- 代码渲染 field: HTML in ```html, SVG in ```svg; avoid inline JS

## Recommendations

1. Read the official guide before building complex cards.
2. Keep fan cards clearly marked and transformative; do not upload copyrighted characters.
3. Prefer stable English tags in regex target structures (`<EnvironmentData>` style) — they are less likely to break.
