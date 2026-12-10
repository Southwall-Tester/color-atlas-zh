# Color Atlas ZH · 多色池中文色彩图鉴

> **在线交互检索与跨色池比色**：https://southwall-tester.github.io/color-atlas-zh/

一个 **100% 纯静态、零后端、开箱即用** 的多色池中文色彩图鉴与反查工具。共收录 **12 大色池 · 1774 种标准色 + 315 灵感色名**，支持在同一个搜索框内跨色池查色、比色、吸色与起名。

---

## 核心功能

1. **12 大色池一键切换与跨库同屏比色**
   - 输入任意色值（`#4E8B73`、`rgb(78, 139, 115)`）或点击取色器，使用 **CIEDE2000** 视觉色差算法在全库 1774 色中按相似度从高到低排序，一眼看到同一个颜色在**中国传统色、芬理希梦、日本和色、和田三造、莫兰迪、马卡龙、多巴胺、敦煌、潘通**里分别叫什么。
2. **中文自然语言描述反查颜色 + 全库 2089 色模糊搜索**
   - 直接输入自然语言，如 `偏灰的浅蓝绿`、`很深的暖酒红`、`带点奶味的淡橘色`、`莫兰迪灰粉`，自动解析为目标色并全库排序；
   - 支持跨全部 12 大色池与灵感库的模糊词组反查（如 `太妃奶糖`、`旧诗玫瑰`）。
3. **本地照片取色（支持 `Ctrl+V` 粘贴截图）**
   - 纯浏览器端 HTML5 Canvas 读取，图片不上传服务器；点击像素 3×3 均值吸色并自动提取 6 个照片主色。
4. **芬理希梦风灵感起名抽屉**
   - 当当前色池最高相似度 `< 85%` 时自动展开，按色差从 315 组手工成对灵感色名库中推荐 6 组候选，支持换一批与一键复制。

---

## 收录色池一览（共 1774 标准色）

| 色池 | 英文名 | 分类 | 收录数 | 简介 |
| --- | --- | --- | ---: | --- |
| **中国传统色** | `Chinese Traditional` | 东方传统色 | **742** | 源自 world-traditional-colors 的 742 种中国传统色，含拼音、色系、冷暖与 CMYK。 |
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
| **潘通年度代表色** | `Pantone Color of the Year` | 现代权威色标 | **16** | 精选 Pantone 色彩研究所 2012–2025 历年年度代表色，记录当代视觉文化与设计风潮。 |

---

## 结构化数据文件（`data/`）

- [`data/all_colors.json`](data/all_colors.json)：全部 1774 种标准色统一结构 JSON
- [`data/pools.json`](data/pools.json)：12 大色池元信息
- [`data/inspiration_bank.json`](data/inspiration_bank.json)：315 组芬理希梦风成对灵感色名库

---

## 数据来源与致谢

- **中国传统色（742 色）**：源自 [nevertoday/world-traditional-colors](https://github.com/nevertoday/world-traditional-colors)（GPL-3.0）
- **芬理希梦 500 色（第4代 TOKYO SEEDS）**：源自 [Southwall-Tester/felissimo-500-colors-v4-zh](https://github.com/Southwall-Tester/felissimo-500-colors-v4-zh)
- **日本传统色 / 和色（250 色）**：源自 [xiaohk/nippon-colors](https://github.com/xiaohk/nippon-colors)
- **和田三造《配色总鉴》（159 色）**：源自 [mattdesl/dictionary-of-colour-combinations](https://github.com/mattdesl/dictionary-of-colour-combinations)（MIT）
- **流行风格与色彩学家色系**：整理自伊顿、歌德、包豪斯/蒙德里安、孟塞尔、莫兰迪、敦煌壁画及 Pantone 年度代表色公开资料。

## 开源协议

本项目因整合了 GPL-3.0 协议的中国传统色数据，整体采用 **GNU General Public License v3.0 (GPL-3.0)** 开源，详见 [LICENSE](LICENSE)。
