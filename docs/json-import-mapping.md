# MUFY JSON Import Mapping

Verified 2026-08-06. MUFY supports importing TavernAI-style JSON, but the mapping is partial.

## Confirmed landing

| JSON (TavernAI V2) | MUFY page field | Status |
|--------------------|----------------|--------|
| `name` | 名称 | ✅ lands |
| `description` | 人设 (character setting) | ✅ lands |
| `first_mes` | 开场设计 (greeting) | ✅ lands |

## Confirmed NOT landing

| JSON field | Page field | Status |
|------------|-----------|--------|
| `personality` | 逆境处理 | ❌ |
| `scenario` | 资料库 (lorebook) | ❌ |
| `mes_example` | 样例对话&文风 | ❌ |
| `system_prompt` | 输出设定 | ❌ |
| `post_history_instructions` | 情节设定 | ❌ |
| `creator_notes` | 作者的话 | ❌ |
| `tags` | 角色标签 | ❌ |
| `alternate_greetings` | 小剧场 / greetings | ❌ |

Multi-character JSON: per-character block fields do not land either (use the per-character 导入角色数据 button, format unconfirmed, or fill manually).

## Probing unknown field names

MUFY internally may use CamelCase field names (e.g. `CreatorDescription` appeared in an error message). To discover the real names, import a **probe card** whose extra fields are prefixed:

```json
{
  "name": "Probe",
  "description": "...",
  "first_mes": "...",
  "探测-逆境处理": "...",
  "探测-情节设定": "...",
  "探测-输出设定": "...",
  "探测-样例对话": "...",
  "探测-默认认知": "...",
  "探测-作者的话": "..."
}
```

Whichever 探测- fields land reveal the real internal field names. A ready-to-use probe card ships in `examples/linwan/linwan-probe-all-fields.json`.

## Recommendations

1. JSON is not a complete import channel — only 3 fields.
2. For clients: deliver the JSON for the 3 automatic fields **plus** the full TXT template (official 5 tags + manual paste section) for everything else.
3. If you need a single-file deliverable, prefer the full TXT template.
