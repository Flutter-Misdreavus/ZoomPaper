# DESIGN.md · 论文库三套界面风格

论文库有 A「通透」、B「温润」、C「克制」三套界面风格，在设置页即时切换，明暗是独立开关。
本文记录切换机制、CSS 架构、三套的 token 与组件约定。实现依据是 `docs/UI_REDESIGN_PLAN.md`，
视觉规格来自 `design-demos/<x>/theme.css`。

## 1. 切换机制

| 项目 | 实现 |
|---|---|
| 状态 | `src/lib/uiTheme.ts`：`UiStyle = "a" \| "b" \| "c"`、`UiMode = "light" \| "dark"` |
| 存储 | `localStorage["zoompaper.ui"]`，JSON `{"style":"a","mode":"light"}`；默认 A / 浅色 |
| API | `getUi()`、`setUi(patch)`、`applyUi(state)`、`useUi()`（`useSyncExternalStore`） |
| 事件 | `UI_CHANGED_EVENT = "zoompaper:ui-changed"`；跨标签页走 `storage` 事件 |
| 生效方式 | `applyUi` 写 `<html data-ui="a\|b\|c" data-mode="light\|dark">` |
| 旧主题 | `data-ui` 存在时 `data-scheme`、`.dark` 类、`<html>` 内联变量全部停用；旧代码保留 |
| 防闪烁 | `index.html` 在应用脚本之前读 `zoompaper.ui` 写 `data-ui` / `data-mode` |
| 启动接线 | `src/main.tsx` 在旧主题的 `applyTheme` / `applyCustomTheme` 之后及其事件监听里调 `applyUi(getUi())` |
| 设置页 | 「常规 → 外观」组：「界面风格」（A / B / C）与「外观」（浅色 / 深色）；旧「主题配色」「JSON 主题」两行保留代码、不渲染 |
| 导航栏 | 左侧图标导航底部的 `.nav-theme` 按钮切换明暗 |

### `dark:` 变体

`src/styles.css`：

```css
@custom-variant dark (&:is(.dark *, :root[data-mode="dark"] *));
```

`.dark` 类被停用后，设置页、帮助页、问答页里写死的 `bg-white dark:…` 会失效，深色模式下变成白底浅字。
所以 `dark:` 变体改为跟随 `<html data-mode>`。三套主题的 token 仍然覆盖 `--background`、`--card` 等现有 token，
其它页面因此跟随配色。

### 浏览器里的示例数据

`src/lib/mockTauri.ts` 只在 `import.meta.env.DEV` 且没有 `window.__TAURI_INTERNALS__` 时安装，
让论文库能在普通浏览器里用 24 篇示例论文渲染。生产构建里这段代码被整段摇掉（依赖文件里两处
`/*#__PURE__*/` 注释，不要删）。示例数据不持久化，写操作刷新后复原。

## 2. CSS 架构

`src/styles.css` 顶部按顺序引入：

1. `src/styles/ui-base.css`：只写结构，不写颜色。应用外壳、导航与侧栏宽度、工具栏、列表滚动区、
   表格列模板（`--cols` / `--cols-select`）、预览面板、弹层与提示定位、`[hidden]`。
   三份主题文件都不写时，论文库仍是一个布局正确的线框。
2. `src/styles/ui-a.css`、`ui-b.css`、`ui-c.css`：各写一套外观。所有规则限定在
   `:root[data-ui="x"]` 与 `:root[data-ui="x"][data-mode="dark"]` 之下，三套互不影响，可即时切换。

## 3. 三套风格速查

| | A「通透」 | B「温润」 | C「克制」 |
|---|---|---|---|
| 参照 | Finder / 邮件 | 图书 / 备忘录 | 预览 / 专业工具 |
| 强调色（浅 / 深） | `#007aff` / `#0a84ff`（实心 `#0066e6` / `#0a6fd6`） | `#2f7d6b` / `#5cc4a8` | `#f56300` / `#ff9f0a` |
| 画布（浅 / 深） | `#ffffff` / `#1c1c1e` | 暖纸白 `#f8f6f1` / `#171817` | `#ffffff` / `#141414`，导航 `#f5f5f5` / `#1a1a1a` |
| 材质 | 侧栏与工具栏半透明 | 暖纸白、圆角分组、弱阴影 | 纯平、发丝线 |
| 圆角 | 6px（`--radius`） | 8px / 14px（`--radius-b` / `--radius-b-lg`） | 4px（直接写在规则里） |
| 行高 | 36px | 50px（另有 1px 下边框） | 32px |
| 选中态 | 实心蓝底白字 | 淡绿底 + 左侧 3px 绿条 | 浅灰底 + 2px 墨线 |
| 签名动作 | 通透顶带 + 实心选中 | 行首封面 + 阅读进度条 | 搜索框居中 + 状态用排版表达 |
| 行内缩略图 | 隐藏 | 显示（真实 PDF 首页） | 隐藏 |

### Token 命名

Demo 的 `--accent`、`--ring`、`--radius` 与应用现有的 shadcn token 同名，三套各自改了名：

| 风格 | 主题私有 token | 覆盖的现有 token |
|---|---|---|
| A | `--a-accent`、`--a-accent-solid`、`--a-accent-soft`、`--a-ring`、`--label`…`--label-4`、`--glass` | `--background`、`--card`、`--primary`、`--accent`、`--ring`、`--radius`、`--sidebar*`、`--zp-*` 等 |
| B | `--brand`、`--brand-deep`、`--brand-soft`、`--focus-ring`、`--paper`、`--sheet`、`--ink`…`--ink-3`、`--radius-b*` | 同上 |
| C | `--c-accent`、`--canvas`、`--rail`、`--ink`…`--ink-3`、`--on-ink*`、`--line`、`--line-2` | 同上 |

现有 token 按 shadcn 语义覆盖（例如 `--accent` 在 A 里是实心蓝，在 C 里是选中底色 `--sel`）。
Demo 里靠 class 隐藏的元素照搬：A、C 隐藏行内的 `.paper-thumb`、`.title-meta`、`.progress`、`.status-ring`。

## 4. 组件约定

### DOM 契约

语义 class 与元素归属见 `docs/UI_REDESIGN_PLAN.md` 附录 A，由
`src/components/library/contract.test.tsx` 锁定。论文库组件里决定外观的 Tailwind 工具类已去掉，
只保留结构性类；外观只由三份主题文件决定。

附录 A 之外、地基阶段新增的类：

| class | 用途 |
|---|---|
| `icon` | 所有 lucide 图标，尺寸由主题的 `.icon` 决定 |
| `is-drop-target` | 侧栏拖拽投放高亮 |
| `is-ask` | NavRail 在问答页的状态 |
| `is-compact` | VenueBadge 的紧凑形态 |
| `venue-icon` | 期刊图标 |
| `parse-progress` / `parse-progress-bar` | 卡片上的解析进度条 |
| `skeleton-list` / `skeleton-row` / `skeleton-card` | 骨架屏 |
| `banner-close`、`search-input`、`rename-input`、`inspector-resize-grip` | 横幅关闭、搜索框、重命名、预览面板拖拽 |
| `paper-thumb-img` | 缩略图里的 `<img>` |

### 共享 `ui/*` 组件上的语义类

`btn`、`btn-primary`、`btn-danger`、`field`、`menu`、`menu-item`、`dialog-popup`、`tooltip`
挂在 `src/components/ui/*` 上，是全局的：

- `.btn` / `.field` 的规则限定在论文库祖先之下（`.content`、`.paper-inspector`、`.trash-list`、`.bulk-bar`），不改其它页面的按钮尺寸和内边距。
- `.menu` / `.dialog-popup` / `.dialog-overlay` / `.tooltip` 是 portal 渲染，无法限定祖先：只写颜色、边框、圆角、阴影，不改尺寸、定位和内边距。
- `.menu` 不设 `position`，定位由 `ui-base.css` 负责。
- `.menu-item[data-highlighted]`（Base UI 的键盘高亮）必须与 hover 同色。
- 菜单类名从 `src/lib/uiClasses.ts` 取（`MENU_POPUP`、`MENU_ITEM`、`MENU_SEP` 等），不再复制粘贴。

### 阅读进度

`src/lib/readingProgress.ts` 的 `getReadingProgress(paper)` 返回 0–1 或 `null`（未知）。
数据来自 `localStorage`：`zoompaper:page:<id>`（上次页码，0 基）与 `zoompaper:pages:<id>`（总页数），
都由 `PdfViewer` 写入。进度 =（上次页码 + 1）÷ 总页数。未知时组件加 `is-indeterminate`。

### 行首缩略图

`src/components/library/PaperThumb.tsx` 接受可选的 `paper`：用 pdf.js 渲染真实 PDF 首页，
进入视口附近才加载、同时最多渲染 2 份、按「PDF 路径 + 宽度档位」做 LRU 缓存（160 条），
没有 PDF 或失败时回退 `.paper-thumb.is-missing` 占位。取 PDF 的方式与 `PdfViewer` 相同。
A、C 在行内隐藏缩略图，所以只有 B 会加载。

### 本轮没有改版的部分

论文库里的对话框（`FolderDialog`、`PaperFolderPicker`、`ReferenceImportDialog`、`Library.tsx` 底部的对话框）
仍是 Tailwind 外观类，只跟随 token 颜色。阅读伙伴窗口在主窗口切换风格后要重载才会跟随。

## 5. 已知取舍

- **对比度**：三套都把少数 Demo 原值调到了正文 ≥ 4.5:1（A 的 `--label-3` 透明度与 `--danger-ink`、B 的 `--ink-3` 与 `--danger`、C 的深色批量栏前景）。星标等非文字标记沿用 Demo。
- **表格最小宽度**：三套都把 `ui-base.css` 的 `.paper-table` / `.trash-list` 最小宽度覆盖为 0，否则 1100–1350px 窗口下列表区会出现横向滚动。
- **菜单项高度**：B 沿用 `ui-base.css` 的 24px，Demo 是 30px（portal 渲染的约束）。
- **没有壁纸**：Demo 的 `--wallpaper` 是模拟桌面窗口的背景，正式应用是原生窗口。
- **B 的缩略图代价**：每张缩略图要完整读取并解析一次 PDF。
