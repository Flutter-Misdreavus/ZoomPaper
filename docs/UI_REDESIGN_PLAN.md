# 论文库三套界面风格 · 并行实现计划

> 本文件是执行依据。执行者（主代理）先读 §0，再按 §3 的阶段推进。
> §2 里已经定好的决策不要重新讨论；计划没覆盖的细节按 §9 处理。

## 0. 速览

| 项目 | 内容 |
|---|---|
| 目标 | 把 `design-demos/` 里的三套论文库界面（A 通透 / B 温润 / C 克制）实现到正式应用，设置页可切换 |
| 范围 | 论文库页面 + 左侧图标导航 + 论文库用到的通用组件；其他页面本轮不单独改版 |
| 开始时间 | 2026-12-10 23:00（本地时间） |
| 分支 | `ui/foundation` → `ui/f1-switch`、`ui/f2-contract` → `ui/a-tongtou`、`ui/b-wenrun`、`ui/c-kezhi` → `ui/integration` |
| 代理 | 主代理 1 个（编排、集成）+ 子代理 5 个（F1、F2、A、B、C） |
| 不做 | 不推送远端；不合并到 `dev` / `main`（留给用户决定） |
| 防休眠 | `caffeinate -dims`，PID 记在 `/tmp/zoompaper-ui-caffeinate.pid`，全部完成后结束它 |

### 0.1 启动检查（每次执行计划都先做）

1. **锁**：`mkdir /tmp/zoompaper-ui.lock` 成功才继续；失败说明已有执行在进行，直接停止。
2. **防重复**：若锁不存在，但 `git branch --list 'ui/*'` 已有 `ui/f1-switch`、`ui/f2-contract`、`ui/a-tongtou` 之一，或 `git worktree list` 有多个 worktree，视为用户已手动启动，直接停止。
3. **防休眠**：`/tmp/zoompaper-ui-caffeinate.pid` 存在且进程还在就沿用；否则启动 `caffeinate -dims` 并把它的 PID 写入该文件。
4. 确认仓库根目录 `git status` 干净，当前分支是 `ui/foundation`，且 `design-demos/`、`PRODUCT.md`、本文件都在其中。

### 0.2 结束检查

1. 结束 caffeinate：先确认 PID 文件里的进程确实是 `caffeinate`，再 `kill` 它；不要结束别的进程。
2. 清理 worktree：`git worktree remove <路径>`；有未提交改动时不要强删，留给用户。
3. 输出总结：分支与提交、测试与构建结果、截图位置、未完成项、已知问题。

## 1. 背景

用户确认三套 Demo 的效果都可以，要求三套都做进正式应用，并在设置里加切换按钮。Demo 是静态 HTML，视觉规格以 `design-demos/<x>/theme.css` 为准，结构以 `design-demos/shared/app.js` 的 `buildShell` 与各 `render*` 函数为准。`PRODUCT.md` 记录了已确认的产品事实。

Demo 自身有两点不要照搬：

- `app.js` 是临时脚本，正式实现沿用现有 React 组件的行为与状态逻辑（`src/pages/Library.tsx`）。
- Demo 的论文数据是虚构示例；正式应用里用真实数据。

## 2. 已定决策

1. **默认风格 A「通透」，默认浅色。**
2. **三套风格取代旧主题色预设。** `data-ui` 为 a/b/c 时，`data-scheme`、`.dark` 类、JSON 高级主题全部停用；旧代码保留不删，设置页隐藏对应控件。
3. **明暗是独立开关**（浅色 / 深色），不跟随系统。
4. **CSS 架构**：`src/styles/ui-base.css` 只写结构；`src/styles/ui-a.css`、`ui-b.css`、`ui-c.css` 各写一套外观，全部限定在 `:root[data-ui="x"][data-mode="light"]` 与 `:root[data-ui="x"][data-mode="dark"]` 作用域下。三套互不影响，可即时切换。
5. **DOM 契约**：地基阶段把附录 A 的语义 class 挂到现有组件上，并去掉论文库组件里决定外观的 Tailwind 工具类（颜色、背景、边框、圆角、阴影、字号字重、内外边距、宽高、间距），只保留结构性类（`flex`、`min-w-0`、`overflow-*`、`shrink-0`、`relative` 等）。之后外观只由三份主题文件决定。
6. **主题文件同时覆盖现有 token**（`--background`、`--card`、`--border`、`--primary`、`--muted*`、`--sidebar*`、`--zp-*` 等），让标签条和其他页面至少颜色跟随。
7. **B 的行首缩略图用真实 PDF 首页**（pdf.js），不是 Demo 里的示意图形；做不出来时退回占位图。
8. **阅读进度**：应用没有现成字段，用 `localStorage` 的 `zoompaper:page:<id>`（上次页码）除以 `zoompaper:pages:<id>`（总页数，由 PdfViewer 写入）；未知时标记 `is-indeterminate`。
9. **文件所有权**：子代理只改自己名下的文件（各节列出）。需要改共享文件时停下，报告主代理，不直接改。
10. **浏览器验证**：每个 worktree 用独立端口跑 vite；截图用本机 Python Playwright（`/opt/homebrew/anaconda3/bin/playwright`）。不要用 MCP 浏览器，多个代理共用一个浏览器会互相干扰。
11. **提交**：中文提交信息，结尾带 `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`；只在本地提交，不推送。

## 3. 阶段

| 阶段 | 预计时间 | 执行者 | 产出 |
|---|---|---|---|
| 0a | 23:00–00:15 | F1、F2 并行 | `ui/f1-switch`、`ui/f2-contract` |
| 0b | 00:15–00:45 | 主代理 | 合并到 `ui/foundation`，测试、构建、截图冒烟 |
| 1 | 00:45–02:45 | A、B、C 并行 | 三个风格分支 |
| 2 | 02:45–03:30 | 主代理 | `ui/integration`：合并、回归、截图、总结 |

主代理在 `ui/foundation` 分支上用 `Agent` 工具的 `isolation: "worktree"` 派生子代理；子代理的第一条命令是 `git switch -c <自己的分支>`。派生子代理时主代理必须停在 `ui/foundation`，不要切换分支。

## 4. 阶段 0：地基

### 4.1 F1「切换与数据」— 分支 `ui/f1-switch`，端口 1421

名下文件：

- `index.html`、`src/main.tsx`
- `src/lib/uiTheme.ts`（新建）、`src/lib/readingProgress.ts`（新建）、`src/lib/mockTauri.ts`（新建）
- `src/pages/Settings.tsx`
- `src/components/PdfViewer.tsx`（只加一处：写入总页数）
- `src/lib/uiTheme.test.ts`（新建）

步骤：

1. **切换机制** `src/lib/uiTheme.ts`：导出 `UiStyle = "a" | "b" | "c"`、`UiMode = "light" | "dark"`、`UI_KEY = "zoompaper.ui"`、`UI_CHANGED_EVENT = "zoompaper:ui-changed"`、`getUi()`、`setUi(patch)`、`applyUi(state)`、`useUi()`（`useSyncExternalStore`）。默认 `{ style: "a", mode: "light" }`。`applyUi` 写 `<html data-ui data-mode>`，并移除 `data-scheme`、`.dark` 类和 `<html>` 上的内联 `style`（旧主题注入的变量）。
2. **防闪烁** `index.html`：在现有脚本之前读 `zoompaper.ui` 并写 `data-ui` / `data-mode`；有 `data-ui` 时跳过旧主题脚本的主体。
3. **启动** `src/main.tsx`：在所有 `applyTheme` / `applyCustomTheme` 调用之后，以及它们的事件监听里，调用 `applyUi(getUi())`。
4. **设置页** `src/pages/Settings.tsx`：「常规 → 外观」组最前面加两行——「界面风格」（A/B/C 三选一，名称与说明见附录 B）和「外观」（浅色 / 深色）。原「主题配色」「JSON 主题」两行不渲染，代码保留。
5. **阅读进度** `src/lib/readingProgress.ts`：`getReadingProgress(paper)` 返回 0–1 或 `null`（未知）。`PdfViewer.tsx` 在已知总页数时写 `zoompaper:pages:<paperId>`，这是对这个文件唯一的改动。
6. **浏览器里的示例数据** `src/lib/mockTauri.ts`：仅在 `import.meta.env.DEV` 且 `window.__TAURI_INTERNALS__` 不存在时，在 `main.tsx` 最前面装一个假的 `__TAURI_INTERNALS__`，让论文库能在普通浏览器里用示例数据渲染。示例数据取自 `design-demos/shared/data.js`（24 篇论文、8 个文件夹、3 篇回收站），字段按 `src/lib/api.ts` 的 `Paper` / `Folder` 类型映射。覆盖论文库加载会调用的全部命令（先读 `src/lib/api.ts` 和 `src/pages/Library.tsx` 确认），其余命令返回空值。生产构建里这段代码必须被 `import.meta.env.DEV` 排除。
7. **验证**：`npm install && npm run test && npm run build` 通过；`npx vite --port 1421 --strictPort` 起服务，用 Python Playwright 打开，确认论文库渲染出 24 篇论文、控制台无报错；设置页能切换三种风格和明暗，刷新后保持。然后提交。

### 4.2 F2「DOM 契约与基础结构」— 分支 `ui/f2-contract`，端口 1422

名下文件：

- `src/components/NavRail.tsx`
- `src/components/library/*`（全部；`PaperThumb.tsx` 为新建占位）
- `src/components/ui/*`（只加语义 class，不改行为）
- `src/pages/Library.tsx`
- `src/lib/uiClasses.ts`（新建）
- `src/styles/ui-base.css`（新建）
- `src/components/library/contract.test.tsx`（新建）

步骤：

1. 对照 `design-demos/shared/app.js` 的 `buildShell` 与各 `render*` 函数，把附录 A 的 class 挂到对应组件的元素上。状态类（`is-unread` / `is-reading` / `is-read`、`is-focused`、`is-checked`、`is-selecting`、`is-trash`、`is-active`、`is-open`、`has-query`、`is-on`、`is-filtered`）由现有状态驱动。
2. 去掉这些组件里决定外观的 Tailwind 工具类（§2.5），保留结构性类。`src/components/ui/*` 只加语义 class（如 `btn`、`btn-primary`、`menu`、`menu-item`、`dialog-popup`、`field`），不动逻辑。
3. 菜单类名收敛到 `src/lib/uiClasses.ts`（`MENU_POPUP`、`MENU_ITEM`、`MENU_SEP`、`MENU_LABEL` 等），替换 `FolderSidebar`、`PaperTable`、`PaperCard`、`BulkBar`、`paperMenu`、`planMenu` 里复制粘贴的弹层类串。
4. 新建 `src/styles/ui-base.css`：只写结构，不写颜色。包括：应用外壳的 flex 方向、导航与侧栏宽度变量、工具栏、列表滚动区、表格列模板变量 `--cols` / `--cols-select`、预览面板定位与宽度、弹层与提示的定位、`[hidden]`。目标是三份主题文件都不写时，论文库仍是一个布局正确的线框。
5. 新建 `src/components/library/PaperThumb.tsx` 占位（只渲染 `.paper-thumb.is-missing`），在 `PaperTable` 行和 `PaperCard` 里使用。B 代理之后会替换它。
6. 新建 `src/components/library/contract.test.tsx`：用固定 props 渲染 `PaperTable`、`PaperCard`、`TopBar`、`FolderSidebar`、`PaperInspector`、`BulkBar`、`TrashList`、`NavRail`，断言附录 A 的关键 class 与属性存在（`.paper-row.is-unread`、`.col-title .paper-thumb`、`.title-meta`、`.progress`、`.status-ring`、`[data-status]`、`--p` 内联变量等）。
7. `npm install && npm run test && npm run build` 通过后提交。F2 不依赖 F1 的示例数据，验证靠单测和构建。

### 4.3 阶段 0b：合并地基（主代理）

1. `git switch ui/foundation`；依次 `git merge --no-ff ui/f1-switch`、`git merge --no-ff ui/f2-contract`。
2. 在 `src/styles.css` 顶部 import 区加四行：`ui-base.css` 和三份 `ui-<x>.css`。三份 `ui-<x>.css` 此时是空文件，由主代理创建（只有一行注释），A/B/C 之后整体覆盖。
3. `npm install && npm run test && npm run build`。
4. `npx vite --port 1420 --strictPort`，用 Python Playwright 截图论文库（列表与网格、浅色与深色）：确认线框布局正确、24 篇论文在列表里、工具栏 / 侧栏 / 预览都在、控制台无报错。
5. 提交，然后派生 A、B、C。

## 5. 阶段 1：三套风格（并行）

| 代理 | 分支 | 端口 | 名下文件 |
|---|---|---|---|
| A「通透」 | `ui/a-tongtou` | 1431 | `src/styles/ui-a.css`、`src/components/library/theme-a/*`（新建，可选） |
| B「温润」 | `ui/b-wenrun` | 1432 | `src/styles/ui-b.css`、`src/components/library/PaperThumb.tsx`、`src/components/library/theme-b/*`（新建，可选） |
| C「克制」 | `ui/c-kezhi` | 1433 | `src/styles/ui-c.css`、`src/components/library/theme-c/*`（新建，可选） |

每个代理的步骤：

1. `git switch -c <自己的分支>`（第一条命令）。
2. `npm install`。
3. 读 `design-demos/<x>/theme.css`（视觉规格）、`design-demos/shared/app.js`（结构）、附录 A、`src/styles/ui-base.css`、现有 `src/styles.css` 的 token。
4. 写 `src/styles/ui-<x>.css`：把 Demo 的 token 与规则搬过来，选择器加 `:root[data-ui="<x>"]` / `:root[data-ui="<x>"][data-mode="dark"]` 作用域；Demo 里靠 class 隐藏的元素（如 A、C 隐藏 `.paper-thumb`、`.title-meta`、`.progress`、`.status-ring`）照搬；补上 Demo 没有但应用里有的部分（继续阅读横幅、错误 / 提示横幅、骨架屏、对话框、选择器弹层、Tooltip）；按 §2.6 覆盖现有 token；窄窗口规则（≤1240px、≤1060px）照搬 Demo。
5. 只改自己名下文件。需要改共享文件时停下，报告主代理。
6. 验证：`npm run test`、`npm run build`；`npx vite --port <端口> --strictPort`；用 Python Playwright 截图 1440×900 与 1100×760、浅色与深色，以及列表、网格、多选 + 批量栏、右键菜单、回收站、空文件夹、设置页的切换控件；与 `design-demos/shots/<x>-*.png` 对照。脚本检查：无横向滚动、无文字截断、工具栏在 1100px 不重叠、正文对比度 ≥ 4.5:1、控制台无报错。
7. 提交，报告分支名、提交哈希、验证结果、未完成项。

B 额外：在 `src/components/library/PaperThumb.tsx` 里用 pdf.js 渲染真实 PDF 首页（懒加载、限制并发、内存缓存、渲染失败或没有 PDF 时回退占位）。限时 75 分钟；做不完就保留占位，在报告里说明。

### 5.1 设计检查器的报警

Impeccable 设计检查器会对 B 的两处报警：暖纸白底（`cream-palette`）和选中行左侧 3px 绿条（`side-tab`）。这两处是用户确认的设计，**不要改**；按 `/impeccable hooks` 的流程用 `ignore-value` 登记忽略（限定到自己的文件）并继续。

其他报警先判断：属于用户确认的设计就登记忽略并在报告里说明；否则修掉。不要为了通过检查改动已确认的设计。

## 6. 阶段 2：集成（主代理）

1. `git switch -c ui/integration ui/foundation`；依次 `git merge --no-ff ui/a-tongtou`、`ui/b-wenrun`、`ui/c-kezhi`。冲突只可能出现在共享文件；逐个解决，保留双方意图。
2. `npm install && npm run test && npm run build`。
3. 三套风格各截一组图（1440×900 浅色与深色、1100×760 浅色），确认三套互不影响、切换即时生效、刷新后保持。
4. 写 `DESIGN.md`：三套风格的 token、组件约定、切换机制。
5. 提交到 `ui/integration`。**不要合并到 `dev` 或 `main`，不要推送。**
6. 按 §0.2 收尾。

## 7. 验收标准

- 设置页「常规 → 外观」能切换 A / B / C 与浅色 / 深色，刷新后保持。
- 三套风格的论文库与对应 Demo 在布局、配色、密度、选中态上一致。
- 1440×900 与 1100×760 下无横向滚动、无文字截断、工具栏不重叠。
- 正文与元信息文字对比度 ≥ 4.5:1（浅色与深色）。
- 论文库原有功能行为不变：搜索、筛选、排序、布局切换、多选与批量操作、预览、回收站、导入。
- `npm run test` 与 `npm run build` 通过。
- `dev` 与 `main` 分支未被改动。

## 8. 风险与回退

| 风险 | 处理 |
|---|---|
| 共享文件冲突 | 所有权规则（§2.9）；必须改时由主代理在集成阶段统一改 |
| 某个风格代理没做完 | 集成时该风格保持线框样式照常可用，在总结里写明；不阻塞另外两套 |
| 示例数据层影响生产 | 只在 `import.meta.env.DEV` 且非 Tauri 环境安装；集成阶段确认生产构建里没有它 |
| B 的真实缩略图拖太久 | 限时 75 分钟，回退占位图 |
| 23:00 自动任务与手动启动同时发生 | 锁 + 分支检查（§0.1） |
| 机器休眠 | caffeinate（§0.1 第 3 步） |

## 9. 计划没覆盖的细节

按 Demo 的样子做。Demo 无法回答时，选最接近 Demo 的一侧，并在报告里列出，不要自行扩大范围。

## 附录 A：DOM 契约

class 与 Demo 相同，元素归属如下。`data-status` 取 `unread` / `reading` / `read`；`--p` 是 0–1 的内联变量。

| 组件 | class |
|---|---|
| `NavRail.tsx` | `nav-rail`、`logo`、`nav-items`、`nav-item`（`is-active`）、`nav-theme` |
| `FolderSidebar.tsx` | `folder-sidebar`、`sidebar-section`、`sidebar-label`、`side-item`（`is-active`）、`side-icon`、`side-name`、`side-count`、`side-tag`、`folder-node`、`folder-row`（`--depth`）、`folder-twisty`（`is-open` / `is-leaf`）、`folder-icon`（`--c`）、`folder-children`、`sidebar-add` |
| `TopBar.tsx` | `top-bar`（`is-trash`）、`top-title`、`top-count`、`search`（`has-query`）、`search-icon`、`search-kbd`、`search-clear`、`top-controls`、`control control-select`（`is-filtered`）、`seg`、`icon-btn`（`is-active`）、`btn-import`、`btn-label`、`btn-danger` |
| `Library.tsx` | `content`、`workspace`、`list-area`、`list-scroll`、`continue-banner`、`banner banner-error`、`banner banner-notice`、`skeleton`、`empty-text` |
| `BulkBar.tsx` | `bulk-bar`、`bulk-count`、`bulk-sep`（按钮 `is-danger`） |
| `PaperTable.tsx` | `paper-table`（`is-selecting`）、`paper-head`、`paper-row`（`is-unread` / `is-reading` / `is-read`、`is-focused`、`is-checked`）、`col-check`、`checkbox`、`col-title`、`title-stack`、`title-line`、`status-ring`（`--p`）、`paper-title`、`chip`（`chip-warn` / `chip-info` / `chip-error` / `chip-due`）、`star`（`is-on`）、`title-meta`、`progress`（`is-indeterminate`，子元素 `i`）、`col-venue`、`col-folder`、`folder-chip`（子元素 `i`，`--c`）、`col-read`、`col-more` |
| `PaperThumb.tsx` | `paper-thumb`（`is-missing`） |
| `VenueBadge.tsx` | `venue-badge`（`data-status`）、`venue-mono`、`status-mark` |
| `PaperGrid.tsx` / `PaperCard.tsx` | `paper-grid`、`paper-card`（状态类同 `paper-row`）、`card-thumb`、`card-main`、`card-head`、`card-title`、`card-meta`、`card-venue`、`card-foot`、`card-time` |
| `TrashList.tsx` | `trash-list`、`trash-head`、`trash-row`、`trash-title`、`trash-date`、`trash-actions` |
| `PaperInspector.tsx` | `paper-inspector`、`inspector-resize`、`inspector-head`、`seg seg-lang`、`inspector-body`、`inspector-thumb`、`inspector-title`、`inspector-authors`、`inspector-actions`、`meta-grid`、`status-pill`（`data-status`）、`link`、`doi`、`inspector-section`、`abstract` |
| 菜单（`paperMenu.tsx`、`planMenu.tsx`、侧栏菜单、`ui/select.tsx`） | `menu`（`dropdown-menu` / `context-menu`）、`menu-item`（`is-checked`、`is-danger`）、`menu-check`、`menu-text`、`menu-hint`、`menu-sep`、`menu-label` |
| `ui/button.tsx` 等 | `btn`、`btn-primary`、`btn-danger`、`field`、`dialog-popup`、`dialog-overlay`、`tooltip` |

## 附录 B：三套风格速查

| | A「通透」 | B「温润」 | C「克制」 |
|---|---|---|---|
| 参照 | Finder / 邮件 | 图书 / 备忘录 | 预览 / 专业工具 |
| 强调色 | 系统蓝（浅 `#0066e6` / 深 `#0a6fd6`） | 品牌绿（浅 `#2f7d6b` / 深 `#5cc4a8`） | 石墨 + 橙（浅 `#f56300` / 深 `#ff9f0a`） |
| 材质 | 侧栏与工具栏半透明 | 暖纸白，圆角分组，弱阴影 | 纯平，发丝线 |
| 圆角 | 6px | 8–14px | 4px |
| 行高 | 36px | 50px（带缩略图） | 32px |
| 选中态 | 实心蓝底白字 | 淡绿底 + 3px 绿条 | 浅灰底 + 2px 墨线 |
| 签名动作 | 通透顶带 + 实心选中 | 行首封面 + 阅读进度条 | 搜索框居中 + 状态用排版表达 |
| 视觉规格 | `design-demos/a/theme.css` | `design-demos/b/theme.css` | `design-demos/c/theme.css` |
| 对照截图 | `design-demos/shots/a-*.png` | `design-demos/shots/b-*.png` | `design-demos/shots/c-*.png` |

## 附录 C：子代理提示词模板

```
你在一个 git worktree 里工作（隔离：worktree）。项目是 ZoomPaper（Tauri v2 + React 19 + Tailwind v4）。

任务：<§4.1 / §4.2 / §5 的 A / B / C>

第一条命令：git switch -c <你的分支名>

然后完整阅读 docs/UI_REDESIGN_PLAN.md 里你的那一节，以及它引用的文件。只改你名下的文件；需要改共享文件时停下并报告。

完成后按计划提交（中文提交信息，结尾带 Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>），然后报告：分支名、提交哈希、验证结果（测试、构建、截图路径）、未完成项、需要主代理处理的共享文件改动。
```
