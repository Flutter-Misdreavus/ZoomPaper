/**
 * 顶部栏（TopBar）：标题 + 论文数量 + 搜索框 + 筛选 / 排序下拉 + 布局切换 + 多选 + 导入。
 * 搜索为标题/作者/摘要即时过滤（纯客户端）；按 `/` 或 ⌘/Ctrl F 可聚焦搜索框。
 * 外观由主题文件决定。
 */
import { useEffect, useRef } from "react";
import { LayoutGrid, List, ListChecks, Loader2, Search as SearchIcon, Trash2, Upload, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { IconTooltip } from "@/components/ui/icon-tooltip";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
export type PaperFilter = "all" | "unread" | "reading" | "read" | "starred";
export type SortBy = "created" | "title" | "read";
export type LibraryLayout = "list" | "grid";

const SORT_LABELS: Record<SortBy, string> = {
  read: "最近阅读",
  created: "添加时间",
  title: "标题",
};

interface Props {
  title: string;
  count: number;
  sortBy: SortBy;
  onSortChange: (v: SortBy) => void;
  /** 搜索关键词（标题/作者/摘要即时过滤） */
  query: string;
  onQueryChange: (v: string) => void;
  onImport: () => void;
  importing: boolean;
  filter: PaperFilter;
  onFilterChange: (filter: PaperFilter) => void;
  layout: LibraryLayout;
  onLayoutChange: (layout: LibraryLayout) => void;
  selectionMode: boolean;
  onToggleSelectionMode: () => void;
  trashMode?: boolean;
  onEmptyTrash?: () => void;
}

const FILTER_LABELS: Record<PaperFilter, string> = {
  all: "全部",
  unread: "未读",
  reading: "在读",
  read: "已读",
  starred: "星标",
};

export function TopBar({
  title,
  count,
  sortBy,
  onSortChange,
  query,
  onQueryChange,
  onImport,
  importing,
  filter,
  onFilterChange,
  layout,
  onLayoutChange,
  selectionMode,
  onToggleSelectionMode,
  trashMode = false,
  onEmptyTrash,
}: Props) {
  const searchRef = useRef<HTMLInputElement>(null);

  // `/` 聚焦搜索框（键盘操作；中文输入态下 "/" 不会作为裸键到达）
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const isShortcut = e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f");
      if (!isShortcut) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [role='menu'], [role='dialog']")) return;
      e.preventDefault();
      searchRef.current?.focus();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className={cn("top-bar", trashMode && "is-trash")}>
      <div className="top-title">
        <h1>{title}</h1>
        <span className="top-count">
          {count} 篇
        </span>
      </div>

      <div className="top-controls">
        {trashMode && (
          <button type="button" onClick={onEmptyTrash} disabled={!onEmptyTrash} className="btn-danger">
            <Trash2 className="icon" />
            清空回收站
          </button>
        )}
        {/* 搜索框：标题/作者即时过滤 */}
        <div className={cn("search", query && "has-query")}>
          <SearchIcon className="icon search-icon" />
          <Input
            ref={searchRef}
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="搜索标题、作者、期刊"
            aria-label="搜索论文"
            className="search-input"
          />
          <kbd className="search-kbd">/</kbd>
          {query && (
            <IconTooltip label="清空搜索">
            <button
              type="button"
              aria-label="清空搜索"
              onClick={() => onQueryChange("")}
              className="search-clear"
            >
              <X className="icon" />
            </button>
            </IconTooltip>
          )}
        </div>

        {!trashMode && <Select value={filter} onValueChange={(v) => onFilterChange(v as PaperFilter)}>
          <SelectTrigger className={cn("control control-select", filter !== "all" && "is-filtered")} aria-label="筛选论文">
            <span className="flex-1 text-left">{FILTER_LABELS[filter]}</span>
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(FILTER_LABELS) as PaperFilter[]).map((key) => <SelectItem key={key} value={key}>{FILTER_LABELS[key]}</SelectItem>)}
          </SelectContent>
        </Select>}
        <Select value={sortBy} onValueChange={(v) => onSortChange(v as SortBy)}>
          <SelectTrigger className="control control-select" aria-label="排序方式">
            <span className="flex-1 text-left">{SORT_LABELS[sortBy]}</span>
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(SORT_LABELS) as SortBy[]).map((k) => (
              <SelectItem key={k} value={k}>
                {SORT_LABELS[k]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="seg" role="group" aria-label="布局">
          <IconTooltip label="列表视图"><button type="button" aria-label="列表视图" aria-pressed={layout === "list"} onClick={() => onLayoutChange("list")} className={cn(layout === "list" && "is-active")}><List className="icon" /></button></IconTooltip>
          <IconTooltip label="卡片视图"><button type="button" aria-label="卡片视图" aria-pressed={layout === "grid"} onClick={() => onLayoutChange("grid")} className={cn(layout === "grid" && "is-active")}><LayoutGrid className="icon" /></button></IconTooltip>
        </div>
        {!trashMode && <IconTooltip label={selectionMode ? "退出多选（Esc）" : "多选论文（也可长按论文）"}>
          <button type="button" aria-label={selectionMode ? "退出多选" : "多选论文"} aria-pressed={selectionMode} onClick={onToggleSelectionMode} className={cn("icon-btn", selectionMode && "is-active")}><ListChecks className="icon" /></button>
        </IconTooltip>}
        {!trashMode && <IconTooltip label={importing ? "正在导入论文" : "导入论文"}><button type="button" onClick={onImport} disabled={importing} aria-label="导入论文" className="btn-import">
          {importing ? <Loader2 className="icon animate-spin" /> : <Upload className="icon" />}
          <span className="btn-label">导入</span>
        </button></IconTooltip>}
      </div>
    </header>
  );
}
