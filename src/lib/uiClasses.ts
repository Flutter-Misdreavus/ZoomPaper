/**
 * 论文库菜单类名收敛：弹层、菜单项、分隔线、标签统一从这里取，
 * 替换各组件里复制粘贴的弹层类串。
 *
 * 只给语义 class 与定位 / 动画相关的结构性 class；颜色、圆角、阴影、间距由三份主题文件决定。
 * 键盘高亮：Base UI 用 `data-highlighted` 标记当前项，主题需要为 `.menu-item[data-highlighted]`
 * 写与 hover 相同的样式（ui-base.css 里只有线框兜底）。
 */
import { cn } from "@/lib/utils";

/** 弹层定位（Base UI Positioner） */
export const MENU_POSITIONER = "isolate z-50";

const MENU_ANIMATION =
  "duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95";

/** 下拉菜单弹层（⋯ 菜单、筛选 / 排序下拉、Select） */
export const MENU_POPUP = cn("menu dropdown-menu", MENU_ANIMATION);

/** 右键菜单弹层 */
export const CONTEXT_MENU_POPUP = cn("menu context-menu", MENU_ANIMATION);

export const MENU_ITEM = "menu-item";
export const MENU_ITEM_DANGER = "menu-item is-danger";
export const MENU_SEP = "menu-sep";
export const MENU_LABEL = "menu-label";
export const MENU_CHECK = "menu-check";
export const MENU_TEXT = "menu-text";
