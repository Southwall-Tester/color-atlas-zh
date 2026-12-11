# Color Atlas ZH · 多色池中文色彩图鉴与设计工作台

> **在线工作台**：https://southwall-tester.github.io/color-atlas-zh/

收录 **13 大色池 · 2,172 种标准色**（另含 315 条独立起名参考词库），覆盖 **查色比色 → 配色生成 → 场景试色 → 颜色起名 → CMF 提案 → 前端 / 终端交付** 完整流程。

支持两种使用方式：
- **纯静态模式**（在线直达或双击本地 `index.html`）：零后端运行全部 10 个模块；在页面右上角「AI 设置」选好服务商预设（自动带入接口地址与模型名，支持 DeepSeek / SiliconFlow / 通义千问 / OpenAI / Ollama）并填入自有 API Key 即可启用全站 AI 能力。
- **本机增强模式**（`python scripts/local_server.py`，服务本身零第三方依赖）：提供本地后端代理、本机 Codex / Claude CLI 接入，以及 `.ase` / `.aco` / Figma Tokens / 批量色卡 ZIP 导出（仅批量 PNG 色卡 ZIP 需额外安装 `pillow`）。

---

## 快速开始

### 让 AI Agent 帮你一键部署与配置

如果你在用 **DSH（DeepSeek Harness）/ WorkBuddy / Trae / 通义灵码 / Claude Code / Codex / Antigravity / Cursor** 等具备本地终端或文件操作能力的 AI Agent，直接把下面这段提示词复制发给它即可：

```text
请帮我在本地部署并启动 Color Atlas ZH：https://github.com/Southwall-Tester/color-atlas-zh
1. 先克隆仓库（如已在本地目录中则直接复用），阅读 README.md 与 skills/color-atlas-designer/SKILL.md。
2. 检查本机 Python 3 环境，启动 scripts/local_server.py（默认端口 8765）；如果我本机已配置 Codex / Claude CLI 或大模型 API Key，请帮我一并接好增强模式。
3. 验证服务与页面可正常访问后，把本地访问地址发给我，并用简明中文告诉我常用入口怎么用。
```

### 完全不懂代码？（给设计 / 美术同学）

- **零安装直接用**：直接打开 [在线工作台](https://southwall-tester.github.io/color-atlas-zh/) 即可；如果想离线收藏，点仓库右上角 **Code → Download ZIP**，解压后直接双击 `index.html` 就能用浏览器打开。
- **看不懂 `CSS` / `JSON` / `Token` / `WCAG` / `OKLCH` 怎么办**：完全不影响日常画画、做平面或做 CMF——你可以直接用「色卡图鉴」「配色生成」「颜色起名」「CMF 设计」，导出 **高清色卡 PNG、CMF 提案板 PNG** 或 **Photoshop / Illustrator 色板（`.ase` / `.aco`）**。
- **想把配色用到网页、PPT、作品集里但不会写代码**：在工作台点「复制 CSS」或「复制 JSON」，直接粘贴发给任意 AI（ChatGPT / DeepSeek / Claude / 豆包 / Kimi 等），说一句「请用这套配色帮我改我的页面 / PPT 模板」，让 AI 替你处理代码即可。

<details>
<summary><b>手动部署本机增强服务（Python 零第三方依赖）</b></summary>

```bash
git clone https://github.com/Southwall-Tester/color-atlas-zh.git
cd color-atlas-zh

# 启动本机增强服务，浏览器打开 http://127.0.0.1:8765
python scripts/local_server.py

# 可选：接入本机 Codex / Claude CLI，或通过环境变量接入 Ollama / OpenAI 兼容接口
python scripts/local_server.py --llm-cli codex
```

</details>

<details>
<summary><b>命令行查色（CLI）与批量导出 PS / Figma / 色卡包</b></summary>

```bash
# 命令行查色（支持真彩色块输出）
python scripts/color_cli.py "#4E8B73" -n 8        # 跨 13 大色池按 CIEDE2000 查最相近色
python scripts/color_cli.py "月白"                # 按中文名 / 拼音 / 英文 / 释义检索
python scripts/color_cli.py --pool dunhuang       # 查看指定色池
python scripts/color_cli.py --daily               # 查看今日一色

# 批量导出色板与高清色卡包（zip 导出需额外安装 pillow）
python scripts/export_swatches.py --pool dunhuang --format ase -o dunhuang.ase
python scripts/export_swatches.py --pool morandi --format aco -o morandi.aco
python scripts/export_swatches.py --pool macaron --format figma -o macaron.tokens.json
python scripts/export_swatches.py --pool dunhuang --format zip -o dunhuang_cards.zip
```

</details>

<details>
<summary><b>作为 AI Agent Skill 使用</b></summary>

仓库内置 [`skills/color-atlas-designer/SKILL.md`](skills/color-atlas-designer/SKILL.md)，可直接导入或复制到 DSH / WorkBuddy / Claude Code / Antigravity / Codex 等支持 Skill 的 Agent 中，让它离线调用全库 2,172 种标准色与 315 条起名参考词库。

</details>

---

## 十大工作台模块（找色 · 配色 · 试色 · 交付）

| 工作台模块 | 解决什么问题 | 核心能力 |
| --- | --- | --- |
| **🎨 色卡图鉴** | 跨文化找色、查色名、照片吸色 | 13 大色池切换、画廊/表格双视图、CIEDE2000 跨库相似度排序、本地照片取色（支持 `Ctrl+V` 截图）、意境搜色、**1080×1440 高清色卡 PNG 预览与导出** |
| **🎴 配色灵感** | 浏览每日灵感与批量色板 | 展示每日推荐色，并按所选色池与色彩关系批量生成灵感色板；点击可试色、收藏或导出 PNG |
| **🧩 配色生成** | 有主色但不知道怎么配辅色与点缀色 | 5 色方案（浅底 / 主色 / 辅色 / 点缀 / 深字），7 种色彩学算法，支持多选色池或**自由全色域**、单色锁定与微调、`Space` 换组、**AI 对话微调**、导出 PNG / CSS / JSON / `.ase` / `.aco` / Figma |
| **🖼️ 场景试色** | 验证色板放到真实界面里的效果 | 实时预览**网页落地页、PPT 演示片、封面海报**，支持单色微调、浅/白/深底色切换、**AI 对话微调**，内置 **WCAG 2.1（AA / AAA）对比度矩阵** |
| **✍️ 颜色起名** | 给任意颜色起高水准中文色名 | 自动检索同色域芬理希梦 500 色范例辅助 AI 原创（支持芬理希梦 / 古典 / 极简 / 甜点 4 种风格），内置 315 条离线词库参考，一键生成高清色卡 PNG |
| **🧵 CMF 设计** | 生成色彩·材质·工艺完整提案 | 室内空间 / 工业 3C / 包装文创 / 家居软装 4 大预设，内置 **14 种程序化纹理预览**（含玻璃 / 磨砂 / 长虹玻璃 / 大理石 / 皮革等），支持**AI 对话微调**、预览并导出 **1600×1920 CMF 提案板 PNG** 与 Markdown 规格表 |
| **🌈 渐变工坊** | 快速调出渐变背景 | 3 色线性/径向渐变画布、角度滑块、8 组预设、**AI 对话微调**、一键复制 CSS |
| **⚙️ UI 主题** | 把选好的颜色落地为前端语义主题 | 从锚点色推导 **Light / Dark 完整语义 Token**（含 OKLCH 与主按钮对比度校验），支持逐个 Token 微调、**AI 对话微调**，一键复制 `globals.css` |
| **💻 终端配色** | 给工作终端换上东方/经典色系 | 生成 16 色 ANSI 终端主题（Dark / Light）并实时预览，支持逐色微调、**AI 对话微调**，一键导出 **Windows Terminal / Ghostty / Alacritty / kitty** 配置 |
| **⭐ 收藏夹** | 留存常用单色与 5 色方案 | 浏览器 `localStorage` 本地持久化，无需登录，支持一键载入试色或导出 JSON |

---

## 全站 AI 能力

接入任意 API（或通过本机增强服务接入 Codex / Claude CLI）后，可在以下场景使用 AI：
- **六大工坊对话微调**：在配色生成、场景试色、CMF 设计、渐变工坊、UI 主题、终端配色中直接用自然语言反馈（如「减少雾蒙蒙的感觉」「背景压成中性炭灰」），系统会自动附带色彩学体检诊断与 3 轮对话记忆进行定向修正，并校验 WCAG 可读性。
- **意境搜色**：输入画面、情绪或电影风格描述，跨 13 大色池检索匹配色。
- **颜色起名**：结合同色域真实范例，为任意 HEX 生成风格统一的中文简名与诗意长名。

---

## 收录色池一览（共 2,172 标准色）

| 色池 | 英文名 | 分类 | 收录数 | 简介 |
| --- | --- | --- | ---: | --- |
| **中国传统色** | `Chinese Traditional` | 东方传统色 | **742** | 源自 world-traditional-colors 的 742 种中国传统色，含拼音、色系、冷暖与 CMYK。 |
| **故宫节气传统色** | `Palace 384 (24 Solar Terms)` | 东方传统色 | **384** | 源自《中国传统色：故宫里的色彩美学》（daodaolee/china-color），按 24 节气收录 384 色，每色皆附真实古籍诗词出处。 |
| **芬理希梦 500 色** | `FELISSIMO 500` | 东方现代诗意色 | **500** | FELISSIMO 第4代 TOKYO SEEDS 500色铅笔完整中日英色卡与诗意长名。 |
| **日本传统色** | `Nippon Colors` | 东方传统色 | **250** | 250 种日本经典和色，含汉字和名与罗马音。 |
| **和田三造配色总鉴** | `Sanzo Wada` | 色彩学家与流派 | **159** | 日本色彩学家和田三造 1933 年《配色总鉴》159 种经典标准色。 |
| **马卡龙色系** | `Macaron Pastel` | 流行风格 | **16** | 高明度、低至中饱和的法式甜点柔彩色，轻盈甜美、治愈减压。 |
| **多巴胺色系** | `Dopamine Brights` | 流行风格 | **16** | 高饱和、高明度、强烈情绪张力的欢快撞色，主打视觉愉悦与活力。 |
| **莫兰迪色系** | `Morandi Muted` | 色彩学家与流派 | **16** | 源自意大利画家乔治·莫兰迪（Giorgio Morandi）的静物画美学：所有色相均掺入柔和灰调，克制、宁静、高级。 |
| **美拉德色系** | `Maillard Style` | 流行风格 | **12** | 取名自食物烘焙褐变时的“美拉德反应”，以焦糖、美式、烤栗、琥珀棕为主轴，秋冬温暖复古氛围拉满。 |
| **赛博朋克色系** | `Cyberpunk Neon` | 流行风格 | **10** | 深邃午夜暗底与高饱和霓虹光管的极致反差，灵感来自科幻雨夜都市与电子合成波（Synthwave）。 |
| **敦煌壁画色系** | `Dunhuang Fresco` | 东方美学 | **12** | 取自莫高窟壁画经典矿物颜料（青金石、石绿、朱砂、土红、泥金），历经千年氧化后的苍茫瑰丽之美。 |
| **色彩学家经典系** | `Color Theorists` | 色彩学家与流派 | **25** | 汇聚歌德《色彩论》、约翰内斯·伊顿十二色相环、包豪斯/蒙德里安风格派与孟塞尔色彩体系的代表色。 |
| **潘通年度代表色** | `Pantone Color of the Year` | 现代权威色标 | **30** | 完整收录 Pantone 色彩研究所 2000–2027 全历年 30 款年度代表色，每色皆附官方年度宣言寄语。 |

---

## 结构化数据文件（`data/`）

- [`data/all_colors.json`](data/all_colors.json)：全部 2,172 种标准色统一结构 JSON
- [`data/pools.json`](data/pools.json)：13 大色池元信息
- [`data/inspiration_bank.json`](data/inspiration_bank.json)：315 条独立起名参考词库（仅用于「颜色起名」模块，不混入图鉴标准色池）

---

## 数据来源与致谢

- **中国传统色（742 色）**：源自 [nevertoday/world-traditional-colors](https://github.com/nevertoday/world-traditional-colors)（GPL-3.0）
- **故宫节气传统色（384 色，附真实古籍诗词出处）**：源自 [daodaolee/china-color](https://github.com/daodaolee/china-color)
- **芬理希梦 500 色（第4代 TOKYO SEEDS）**：源自 [Southwall-Tester/felissimo-500-colors-v4-zh](https://github.com/Southwall-Tester/felissimo-500-colors-v4-zh)
- **日本传统色 / 和色（250 色）**：源自 [xiaohk/nippon-colors](https://github.com/xiaohk/nippon-colors)
- **和田三造《配色总鉴》（159 色）**：源自 [mattdesl/dictionary-of-colour-combinations](https://github.com/mattdesl/dictionary-of-colour-combinations)（MIT）
- **流行风格与色彩学家色系**：整理自伊顿、歌德、包豪斯/蒙德里安、孟塞尔、莫兰迪、敦煌壁画及 Pantone 年度代表色公开资料。

## 开源协议

本项目因整合了 GPL-3.0 协议的中国传统色数据，整体采用 **GNU General Public License v3.0 (GPL-3.0)** 开源，详见 [LICENSE](LICENSE)。
