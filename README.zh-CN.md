# MUFY 制卡工作流

> 一套经过实战验证的 [MUFY](https://chat.mufy.ai/create) 角色卡制作流程：模板、字段映射、浏览器自动化、物品图生成、质量检查全覆盖。

[English](README.md) · [快速上手](docs/quickstart.md) · [字段速查](docs/field-reference.md) · [完整流程](docs/workflow.md) · [常见问题](docs/troubleshooting.md)

## 为什么需要这个项目

MUFY 的建卡页面功能强大，但学习曲线陡峭：

- 官方模板文件只支持 **5 个字段**——开场设计、默认认知、作者的话、物品栏、资料库、正则等都要手动填写
- JSON 导入实测只有 **3 个字段可靠**落位（`name` / `description` / `first_mes`）
- 物品图片是必填项，但生成质量不稳定（中文提示词喂英文模型 = 灾难）

本仓库把 2026-08-06 实测打通的全流程整理成可复用、可推广的标准流程，让你几小时出卡而不是折腾几天。

## 仓库结构

```text
.
├── README.md                  # 英文总览
├── README.zh-CN.md            # 中文总览（本文件）
├── docs/                      # 指南（流程、字段、导入映射、物品图、排错）
├── templates/                 # 可复用模板（完整版 TXT / JSON / 正则 XML）
├── scripts/                   # 浏览器自动化（CDP）+ 物品图生成器（ComfyUI）
├── examples/linwan/           # 原创测试卡 + 示例物品图
└── .github/workflows/         # CI：脚本与模板语法校验
```

## 核心结论（实测验证）

| 主题 | 结论 |
|------|------|
| 官方 TXT 模板 | 5 个标签可靠导入：人设 / 逆境处理 / 情节设定 / 输出设定 / 样例对话&文风；扩展标签会被**忽略**，放手动粘贴区 |
| JSON 导入 | 只有 `name` / `description` / `first_mes` 落到页面，其余字段需手动填 |
| 正则 XML 导入 | mufy 不识别；按官方引导流程手动创建（目标字符 / 替换字符串 / 输出设定） |
| 文件上传 | 必须**真实点击**（CDP `Input.dispatchMouseEvent`），再拦截 `fileChooserOpened` 用 `backendNodeId` 设置文件；JS `click()` 和直接 `DOM.setFileInputFiles` 均无效 |
| 物品图 | 提示词必须**英文**（`desc_en`），首选写实模型（如 Juggernaut-XL）；动漫模型对物品细节不稳定；上传前用识图模型验证 |

## 快速上手

1. 读 [docs/quickstart.md](docs/quickstart.md)：手工 / JSON 导入 / 自动化三条建卡路径
2. 复制 `templates/mufy-card-template-full.txt`，填官方 5 标签 + 手动粘贴区
3. 按 [docs/workflow.md](docs/workflow.md) 走完整生产流程（需求 → 大纲 → 正文 → 物品 → 正则 → 质检）
4. 自动化用 `scripts/`，物品图规范见 [docs/item-images.md](docs/item-images.md)

## 环境要求

- MUFY 账号（https://chat.mufy.ai/create）
- Node.js ≥ 18（CDP 脚本）
- Python 3.10+（物品图生成器，需要 `requests`、`PyYAML`、`Pillow`）
- （可选）本地 [ComfyUI](https://github.com/comfyanonymous/ComfyUI) 用于生成图片
- （可选）Gemini API 密钥（自备 `vision.py`，用于图片验证）

## 合规声明

- **平台条款**：浏览器自动化可能涉及商业平台交互，仅用于个人工作流，请确保符合 MUFY 服务条款与内容规范
- **版权**：本仓库只包含原创内容与基于公开格式信息整理的模板；官方文档**不在此分发**，见 [docs/mufy-platform-guide.md](docs/mufy-platform-guide.md) 的摘要与链接
- **内容规范**：MUFY 有严格内容红线（禁真实人物冒充、禁版权角色、禁有害内容），详见 [docs/mufy-platform-guide.md](docs/mufy-platform-guide.md)

## 参与贡献

发现字段映射有差异？有更好用的正则？欢迎提 Issue 或 PR，见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 许可证

[MIT](LICENSE)
