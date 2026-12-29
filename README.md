<p align="center">
  <img src="docs/images/hero.jpg" alt="ZoomPaper" width="100%" />
</p>

<h1 align="center">ZoomPaper</h1>

<p align="center"><b>读进去。</b><br />本地优先的论文阅读与知识管理应用</p>

<p align="center">
  <a href="https://github.com/Flutter-Misdreavus/ZoomPaper/releases"><img src="https://img.shields.io/github/v/release/Flutter-Misdreavus/ZoomPaper?style=flat-square&color=287c70" alt="最新版本" /></a>
  <img src="https://img.shields.io/badge/macOS-Apple_Silicon-181818?style=flat-square&logo=apple&logoColor=white" alt="macOS Apple Silicon" />
  <img src="https://img.shields.io/badge/Tauri_2-React_19-24c8db?style=flat-square" alt="Tauri 2 与 React 19" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="https://github.com/Flutter-Misdreavus/ZoomPaper/releases/latest">下载</a> ·
  <a href="#演示视频">演示视频</a> ·
  <a href="#功能">功能</a> ·
  <a href="#安装与配置">安装与配置</a> ·
  <a href="docs/USER_GUIDE.md">使用文档</a> ·
  <a href="#开发与构建">开发与构建</a> ·
  <a href="https://github.com/Flutter-Misdreavus/ZoomPaper/issues">问题反馈</a>
</p>

论文不该只是一张图。ZoomPaper 把 PDF 解析成有结构的正文，让翻译、批注、检索和问答都从原文出发，也能回到原文。论文、标注、索引和会话保存在你的电脑上；解析与 AI 功能使用你自己配置的服务。

## 演示视频

https://github.com/user-attachments/assets/99747586-2ee5-4a1e-938b-0949a7076aa7

<p align="center"><sub>82 秒，静音也能看懂 · <a href="https://github.com/Flutter-Misdreavus/ZoomPaper/releases/download/v0.7.0/ZoomPaper_1080p.mp4">下载 1080p 原片（MP4，62.1 MiB）</a></sub></p>

## 功能

| | |
| --- | --- |
| **[解析](#解析读懂每一处结构)** | 本地 PDF 批量导入，MinerU 后台解析，自动建立索引，并通过 DOI 补全出版信息 |
| **[翻译](#翻译全文逐段划词)** | 全文翻译、中英对照、划词释义 |
| **[标注](#标注想法留在原处)** | 高亮、批注、图片标注，笔记可导出 |
| **[问答](#问答每个回答都有出处)** | 单篇与跨论文问答，引用可跳回原文；另有关键词搜索与本地语义检索 |
| **[AI 博客](#ai-博客把论文讲给你听)** | 中文解读与六个维度的深度剖析，另有论文测验 |
| **[文献管理](#文献管理井然有序)** | 嵌套文件夹、收藏、阅读状态、批量操作、回收站，支持 Zotero 题录导入 |
| **[阅读时间线](#阅读时间线读过的都算数)** | 阅读时长、年度热力图、阅读计划，还有一只桌面阅读伙伴 |
| **[浏览器扩展](#浏览器扩展从网页到论文库)** | 在 Chrome 或 Edge 中，从论文网页直接导入 |

此外还有主题配色与 JSON 高级主题、中英文展示偏好、论文库迁移、备份与恢复。

### 解析：读懂每一处结构

标题、段落、图表、公式，MinerU 逐块识别，并还原双栏论文的阅读顺序。PDF 保存后就能打开阅读，解析在后台进行。

<p align="center">
  <img src="docs/images/parse.jpg" alt="解析示意：论文页面拆分为结构块，绿线标出阅读顺序" width="100%" />
</p>

### 翻译：全文、逐段、划词

译文按段生成，可切换纯英文、纯中文或中英对照。遇到生词，选中即可查看释义。翻译在后台运行，切换论文也不会中断。

<p align="center">
  <img src="docs/images/translate.png" alt="AI 翻译：中英对照，译文紧随原文段落" width="100%" />
</p>

### 标注：想法，留在原处

原文、译文和博客都支持选文高亮、批注、翻译和提问。点击注释列表中的记录，即可回到当时划线的位置。

<p align="center">
  <img src="docs/images/reader.png" alt="阅读工作区：PDF 原文中的高亮与右侧注释列表" width="100%" />
</p>

- **图片标注**：译文和博客中的图片可以放大、拖动，用画笔圈注或添加位置备注；同一张图的标注在不同视图间共享。
- **多论文标签**：拖动排序、搜索切换、撤销关闭；重启后恢复标签与阅读位置。

### 问答：每个回答，都有出处

在阅读器里问当前论文，在知识库里问所有论文。点击回答中的引用，即可跳到对应的原文位置。

<p align="center">
  <img src="docs/images/sources.jpg" alt="问答示意：多篇论文中的段落汇成一个回答" width="100%" />
</p>

<p align="center">
  <img src="docs/images/ask.png" alt="知识库问答：跨论文归纳，每条结论附带引用编号" width="100%" />
</p>

| 模式 | 适合 | 执行方式 |
| --- | --- | --- |
| 快速 | 术语解释、直接定位、简短概括 | 单轮检索后生成回答 |
| 深度 | 多步检索、综合分析 | 多轮调用语义检索、章节精读、标注与译文等工具，必要时向你澄清，并展示执行过程 |

需要外部资料时可打开联网检索。它使用 DeepSeek 或 Anthropic 的原生搜索能力，需配置相应服务。

### AI 博客：把论文讲给你听

根据论文正文生成中文解读，从背景、方法讲到实验与局限，并保留图表与公式。「深度剖析」再从任务、挑战、洞见、创新、潜在缺陷和动机六个维度拆解论文。读完还可以做一组测验，检查自己是否真的理解。

<p align="center">
  <img src="docs/images/blog.png" alt="AI 博客：用类比讲解论文的核心方法，并附论文插图" width="100%" />
</p>

### 文献管理：井然有序

一篇论文可以归入多个文件夹，文件夹可以层层嵌套。按标题、作者、摘要或会议搜索，按阅读状态筛选，在列表与卡片视图之间切换。

<p align="center">
  <img src="docs/images/library.png" alt="论文库：文件夹、阅读进度、出版信息与摘要概览" width="100%" />
</p>

### 阅读时间线：读过的，都算数

记录每天的阅读时长与读完的论文，汇成一张年度热力图。可以设定每日目标，也可以列一份论文清单，按计划读完。

<p align="center">
  <img src="docs/images/timeline.png" alt="阅读时间线：今日统计、年度热力图、阅读计划与历史" width="100%" />
</p>

桌面阅读伙伴会用气泡告诉你阅读与后台任务的进展，也能快速导入论文或继续阅读。可在设置中切换或隐藏。

<p align="center">
  <img src="docs/images/companion.png" alt="桌面阅读伙伴" width="260" />
</p>

### 浏览器扩展：从网页到论文库

ZoomPaper Connector 支持 Chrome 和 Edge，可从论文详情页或 PDF 链接发起导入。全文由浏览器下载，沿用你当前的登录状态与网络环境；应用确认保存后返回回执，正文解析随即进入后台队列。

扩展可识别 arXiv、OpenReview、ACL Anthology 等来源的元数据与全文链接。下载失败时，可以改选候选地址、手动输入链接或重试。支持范围与限制见 [浏览器导入说明](docs/BROWSER-SUPPORT.md)，安装与更新见 [Connector 文档](browser-extension/README.md)。

## 安装与配置

### 安装

[下载最新版本](https://github.com/Flutter-Misdreavus/ZoomPaper/releases/latest)

目前自动发布的是 **macOS Apple Silicon（M 系列芯片）** 的 `.dmg` 安装包：打开后将应用拖入「应用程序」即可。其他平台以 Release 实际附件为准，Windows 可参考 [构建说明](docs/WINDOWS.md) 自行编译。

<details>
<summary>macOS 首次打开提示与命令行安装</summary>

未公证版本首次打开时，可在「系统设置 → 隐私与安全性」中允许打开。若提示「已损坏」，请先确认安装包来自本仓库的 Releases；该提示也可能与隔离标记或签名有关，并不能单凭提示判断文件是否损坏。

确认来源后，可移除该应用的隔离标记再尝试打开：

```sh
xattr -dr com.apple.quarantine /Applications/ZoomPaper.app
```

也可使用仓库安装脚本（macOS，有对应架构安装包时可用）：

```sh
curl -fsSL https://raw.githubusercontent.com/Flutter-Misdreavus/ZoomPaper/main/install.sh | sh
```

脚本会下载匹配架构的安装包、安装到 `/Applications` 并移除隔离标记；已安装相同版本时跳过。

</details>

### 服务配置

默认本机提取 PDF 文字层，无需解析服务密钥。需要云端结构化解析或 AI 功能时，在「设置」中配置对应服务：

| 服务 | 用途 | 配置说明 |
| --- | --- | --- |
| 本机提取（默认） | PDF 文字层转正文与章节 | 无需 Key；最多 400 页，不含 OCR、公式和图表结构还原 |
| MinerU（可选） | PDF 转为结构化 Markdown | 需要更完整的公式、表格和图片结构时选择并配置 Key |
| OpenAI / Anthropic / Gemini / DeepSeek 或兼容接口 | 问答、翻译、博客、测验 | 使用 AI 功能时任选可用配置 |
| 本地 Embedding 模型 | 建立向量索引、语义检索 | 首次使用需下载模型，之后在本机推理 |

PDF 保存后即可阅读原文；正文检索和相关 AI 功能需等后台解析完成。API 调用费用由所选服务商收取。

### 导入与阅读

1. 点击论文库右上角的**导入**按钮，选择一个或多个 PDF；也可以使用浏览器扩展导入。
2. 双击论文打开阅读工作区，选中文字可执行翻译、标注或提问。
3. 在工作区切换原文、AI 翻译或 AI 博客；右侧面板提供问答与测验。

完整操作见 [使用文档](docs/USER_GUIDE.md)，应用内的「帮助」也能查到，还可以直接向 AI 提问。

## 数据与存储

无需注册账号。论文文件、解析结果、向量索引、阅读记录、标注和会话都保存在本机。

以下功能会连接外部服务：

- **PDF 解析**：默认在本机读取文字层；仅明确选择 MinerU 云端解析时上传文件。
- **AI 功能**：将请求与所需上下文发送至你配置的模型服务；联网检索会把查询发送至所选搜索服务。
- **DOI 补全**：向 Crossref / DataCite 查询 DOI。

语义检索在本机完成，使用本地 Embedding 模型和 SQLite 向量索引，仅首次运行需下载模型。

默认数据目录：

- macOS：`~/Library/Application Support/com.paper-reader/`
- Windows：`%APPDATA%\com.paper-reader\`（使用 `dirs::data_dir()` 定位）

```text
com.paper-reader/
├── database.sqlite       # 论文元数据、向量索引、会话等
├── settings.json         # API 密钥与配置
└── papers/               # 可在设置中迁移论文库位置
    └── {uuid}/
        ├── paper.pdf     # 原始论文
        ├── paper.md      # 结构化正文
        ├── images/       # 解析图片
        ├── blog.md       # 已生成的博客
        ├── annotations.json
        └── translation.json
```

「设置 → 数据与存储」提供完整备份与恢复：备份包含论文与生成内容、会话、标注和界面偏好，**不包含 API 密钥**。恢复通过校验后在重启时生效，保留当前 API 配置；操作前请等待后台任务完成。`settings.json` 中的密钥以本地明文保存，请妥善保管。

## 开发与构建

### 无 MinerU Key 的本机提取

默认在本机提取 PDF 文字层，生成正文、章节和可搜索分块；最多支持 400 页，扫描件与结构化公式/表格需要其他解析方式。可在「设置 → 导入与解析」明确切换到 MinerU 云端。详细行为及限制见 [本机正文提取说明](docs/LOCAL_PARSING.md)。

桌面端基于 **Tauri v2 + Rust + React 19 + TypeScript**，使用 Tailwind CSS v4、Base UI 与 Motion 构建界面。

Windows 环境准备、构建和已验证范围见 [Windows 构建说明](docs/WINDOWS.md)。

在 macOS 上开发需准备 **Node.js 20.19+ 或 22.12+**、Rust stable 和 Xcode Command Line Tools（`xcode-select --install`）。其他平台需安装对应的 Tauri 系统依赖；当前发布工作流验证的打包目标为 Apple Silicon macOS。

```bash
git clone https://github.com/Flutter-Misdreavus/ZoomPaper.git
cd ZoomPaper
npm ci

npm run tauri dev       # 启动桌面开发环境
npm run test            # 前端测试
npm run tauri build     # 构建桌面安装包
```

构建产物在 `src-tauri/target/release/bundle/`；指定 target 构建时位于对应 target 子目录。浏览器扩展可通过 `npm run package:extension` 打包，详见 [扩展开发说明](browser-extension/README.md)。

### 技术架构

```mermaid
flowchart LR
    A[本地 PDF / 浏览器收集] --> B[本机文字层提取 / 可选 MinerU 结构化解析]
    B --> C[本地文件与 SQLite]
    C --> D[fastembed 本地向量索引]
    D --> E[语义检索 / 跨论文问答]
    C --> F[阅读 / 翻译 / 博客]
    F --> G[标注 / 笔记 / 测验]
    E --> H[引用回到原文]
```

| 模块 | 实现与入口 |
| --- | --- |
| 论文工作区 | `src/components/PaperWorkspace.tsx`：论文库与多标签阅读 |
| 阅读与 AI 界面 | `src/pages/Reader.tsx`、`AskPage.tsx`：原文、翻译与问答 |
| 桌面命令 | `src-tauri/src/commands.rs` + `lib.rs`：前后端通信与注册 |
| 深度问答 | `src-tauri/src/agent/`：执行循环、工具注册与调用 |
| 模型与解析服务 | `src-tauri/src/ai/`：多 Provider LLM、Embedding、MinerU |
| 检索与存储 | `src-tauri/src/rag/` + `db/`：fastembed、SQLite、sqlite-vec（384 维） |

发布流程、Developer ID 签名与公证配置见 [发布说明](docs/RELEASING.md)。

## 贡献

欢迎通过 [Issues](https://github.com/Flutter-Misdreavus/ZoomPaper/issues) 反馈问题或提出建议，也欢迎提交 Pull Request。报告问题时，请附上系统、应用版本和复现步骤。

## 素材署名

演示视频与截图使用了以下论文，均以 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 发布，版权归原作者所有；画面对论文页面做了裁切、分块、高亮、翻译等处理。

<details>
<summary>论文列表（9 篇）</summary>

- [FlashBlock: Attention Caching for Efficient Long-Context Block Diffusion](https://arxiv.org/abs/2602.05305v3)
- [FLASHLOOP: Fast and Memory-Efficient Looped Transformers via Lazy Updates](https://arxiv.org/abs/2609.29812v2)
- [MiniCache: KV Cache Compression in Depth Dimension for Large Language Models](https://arxiv.org/abs/2405.14366v2)
- [Mixture-of-Recursions: Learning Dynamic Recursive Depths for Adaptive Token-Level Computation](https://arxiv.org/abs/2507.10524v3)
- [Fixed-Point Reasoners: Stable and Adaptive Deep Looped Transformers](https://arxiv.org/abs/2606.18206v1)
- [Hyperloop Transformers](https://arxiv.org/abs/2604.21254v3)
- [Sparse Layers are Critical to Scaling Looped Language Models](https://arxiv.org/abs/2605.09165v2)
- [LoopFold: Parallelizing Recurrent Depth in Looped Transformers](https://arxiv.org/abs/2610.35556v1)
- [Inside the Loop: A Mechanistic Study of Weight-Tied Transformers on Depth-Bound Algorithmic Tasks](https://arxiv.org/abs/2610.24135v1)

</details>

译文与博客由 AI 生成。问答内容依据论文摘要撰写，并非模型实际输出；文件夹、批注、阅读状态与时长等均为演示数据。界面可能与发布版本略有差异。

## 许可证

[MIT](LICENSE) · Copyright 2025 Flutter-Misdreavus
