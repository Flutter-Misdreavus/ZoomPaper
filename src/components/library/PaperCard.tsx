/**
 * 论文卡片（PaperCard）：状态驱动极简卡片。
 * 结构：缩略图 + 标题(2行截断) + 作者 + 期刊/会议 + 解析状态 + 星标 + 更多。
 * 长按进入多选模式后显示复选框；双击打开论文。外观由主题文件决定。
 */
import { usePreferences, paperTitle } from "@/lib/preferences";
import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { useMemo, useRef, useState, type CSSProperties } from "react";
import { CalendarClock, Check, MoreHorizontal, Star } from "lucide-react";
import { cn, formatTime, parseProgressPercent } from "@/lib/utils";
import { folderColor } from "@/lib/folderColors";
import { PAPER_DRAG_MIME } from "@/lib/folders";
import {
  CONTEXT_MENU_POPUP,
  MENU_POPUP,
  MENU_POSITIONER,
} from "@/lib/uiClasses";
import type { Folder, Paper, ParseProgress, ReadingPlan, ReadingStatus } from "@/lib/api";
import { PaperMenuItems, type PaperMenuActions } from "./paperMenu";
import {
  PlanSubmenu,
  dueBadge,
  type PlanMenuPrimitives,
} from "./planMenu";
import { RenameInput } from "./RenameInput";
import { IconTooltip } from "@/components/ui/icon-tooltip";
import { useLongPressSelection } from "@/hooks/useLongPressSelection";
import { VenueBadge } from "./VenueBadge";
import { PaperThumb } from "./PaperThumb";

/** 解析状态作为次要元信息显示：进行中 / 失败用 chip 语义色，其余为中性 chip。 */
const PARSE_STYLE: Record<string, { label: string; className: string }> = {
  ready: { label: "已解析", className: "chip" },
  parsing: { label: "解析中…", className: "chip chip-info" },
  unparsed: { label: "未解析", className: "chip" },
  failed: { label: "解析失败", className: "chip chip-error" },
};

function readingStatusOf(s: string): ReadingStatus {
  return s === "unread" || s === "reading" || s === "read" ? s : "unread";
}

export interface PaperCardProps {
  paper: Paper;
  /** 全部文件夹（用于解析归属色点与名称） */
  folders: Folder[];
  selected: boolean;
  selectedIds: ReadonlySet<string>;
  /** 选择模式中显示复选框 */
  selectionMode: boolean;
  onLongPress: (paperId: string) => void;
  isRenaming: boolean;
  parsing: boolean;
  progress?: ParseProgress | null;
  /** 当前处于某文件夹视图时的 folderId；null = 全部/未分类视图 */
  currentFolderId: string | null;
  onToggle: (paperId: string) => void;
  onSelectionDragStart: (paperId: string, selected: boolean) => void;
  onSelectionDragEnter: (paperId: string) => void;
  onOpen: (paperId: string) => void;
  onStartRename: (paper: Paper) => void;
  onCommitRename: (paper: Paper, title: string) => void;
  onCancelRename: () => void;
  /** 打开归属面板；未选中该论文时以它为目标 */
  onPickFolder: (paper: Paper) => void;
  onSetStatus: (paper: Paper, status: ReadingStatus) => void;
  onBulkSetStatus: (status: ReadingStatus) => void;
  onBulkDelete: () => void;
  /** 全部阅读计划（卡片据此计算所在计划与目标计划） */
  plans: ReadingPlan[];
  /** 快捷加入/更新日期：planId 为 null 时由 Library 自动新建计划 */
  onPlanQuickAdd: (paper: Paper, planId: string | null, dueTs: number | null) => void;
  onPlanRemove: (paper: Paper, planId: string) => void;
  /** 打开自定义日期浮层（Library 层） */
  onPlanCustomDate: (paper: Paper, planId: string | null) => void;
  onToggleStar: (paper: Paper) => void;
  /** 点击文件夹 pill 跳转到对应文件夹视图 */
  onJumpToFolder: (folderId: string) => void;
  onParse: (paperId: string) => void;
  onDelete: (paper: Paper) => void;
  onRemoveFromCurrentFolder: (paper: Paper) => void;
}

export function PaperCard(props: PaperCardProps) {
  const prefs=usePreferences();
  const {
    paper,
    folders,
    selected,
    selectedIds,
    selectionMode,
    onLongPress,
    isRenaming,
    parsing,
    progress,
    currentFolderId,
    onToggle,
    onSelectionDragStart,
    onSelectionDragEnter,
    onOpen,
    onStartRename,
    onCommitRename,
    onCancelRename,
    onPickFolder,
    onSetStatus,
    onBulkSetStatus,
    onBulkDelete,
    plans,
    onPlanQuickAdd,
    onPlanRemove,
    onPlanCustomDate,
    onToggleStar,
    onJumpToFolder,
    onParse,
    onDelete,
    onRemoveFromCurrentFolder,
  } = props;

  const st = PARSE_STYLE[paper.parse_status] ?? PARSE_STYLE.unparsed;
  const hasPdf = Boolean(paper.pdf_path?.trim());
  const percentRef = useRef(0);
  if (!progress) percentRef.current = 0;
  else percentRef.current = Math.max(percentRef.current, parseProgressPercent(progress));
  const status = readingStatusOf(paper.reading_status);
  const longPress = useLongPressSelection((paperId) => {
    onLongPress(paperId);
    onSelectionDragStart(paperId, selected);
  });
  // 归属文件夹（多归属；按 id 解析，脏数据过滤）
  const folderById = useMemo(() => new Map(folders.map((f) => [f.id, f])), [folders]);
  const paperFolders = paper.folder_ids
    .map((id) => folderById.get(id))
    .filter((f): f is Folder => Boolean(f));

  const useBulkActions = selectionMode && selected;
  const menuActions: PaperMenuActions = {
    onOpen: () => onOpen(paper.id),
    onRename: () => onStartRename(paper),
    onPickFolder: () => onPickFolder(paper),
    onRemoveFromCurrentFolder: currentFolderId
      ? () => onRemoveFromCurrentFolder(paper)
      : undefined,
    onSetStatus: (s) => useBulkActions ? onBulkSetStatus(s) : onSetStatus(paper, s),
    currentStatus: status,
    onDelete: () => useBulkActions ? onBulkDelete() : onDelete(paper),
  };

  // ---------- 阅读计划子菜单（提醒事项式快捷定日期） ----------
  const papersPlans = plans.filter((p) => p.type === "papers");
  const activePapersPlans = papersPlans.filter((p) => p.active);
  const containingPlan =
    papersPlans.find((p) => p.items.some((i) => i.paper_id === paper.id)) ?? null;
  const currentDue =
    containingPlan?.items.find((i) => i.paper_id === paper.id)?.due_date ?? null;
  const [targetPlanId, setTargetPlanId] = useState<string | null>(null);
  // 目标计划：已加入的 > 手动选择的 > 最新的进行中计划
  const effectiveTarget =
    containingPlan ??
    activePapersPlans.find((p) => p.id === targetPlanId) ??
    activePapersPlans[0] ??
    null;

  const renderPlanSubmenu = (P: PlanMenuPrimitives) => (
    <PlanSubmenu
      P={P}
      activePlans={activePapersPlans}
      containingPlan={containingPlan}
      targetPlanId={effectiveTarget?.id ?? null}
      onSelectTarget={setTargetPlanId}
      onQuickDate={(due) => onPlanQuickAdd(paper, effectiveTarget?.id ?? null, due)}
      onCustomDate={() => onPlanCustomDate(paper, effectiveTarget?.id ?? null)}
      onRemove={
        containingPlan ? () => onPlanRemove(paper, containingPlan.id) : null
      }
    />
  );

  // 卡片 footer 的截止日期 pill（未读完且在计划中带日期时）
  const duePill =
    status !== "read" && currentDue != null ? dueBadge(currentDue, false) : null;

  function handleDragStart(e: React.DragEvent) {
    longPress.cancel();
    const ids = selected ? [...selectedIds] : [paper.id];
    if (!selected) onLongPress(paper.id);
    e.dataTransfer.setData(PAPER_DRAG_MIME, JSON.stringify(ids));
    e.dataTransfer.effectAllowed = "copy";
  }

  return (
    <ContextMenuPrimitive.Root>
      <ContextMenuPrimitive.Trigger
        render={
          <div>
            <div
              draggable
              {...longPress.bind(paper.id)}
              onContextMenu={(event) => { if (longPress.suppressContextMenu(paper.id)) event.preventDefault(); }}
              onDragStart={handleDragStart}
              tabIndex={0}
              role="button"
              data-paper-item
              aria-label={paper.title}
              onClick={(event) => {
                if (longPress.consumeClick(paper.id)) { event.preventDefault(); event.stopPropagation(); return; }
                if (selectionMode) onToggle(paper.id);
              }}
              onDoubleClick={() => { if (!selectionMode) onOpen(paper.id); }}
              onPointerEnter={() => { if (selectionMode) onSelectionDragEnter(paper.id); }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (selectionMode) onToggle(paper.id);
                  else onOpen(paper.id);
                } else if (e.key === " " && !e.repeat) {
                  e.preventDefault();
                  if (selectionMode) onToggle(paper.id);
                  else onLongPress(paper.id);
                }
              }}
              className={cn("paper-card select-none", `is-${status}`, selected && "is-checked")}
            >
              <span className="card-thumb">
                <PaperThumb paper={paper} />
              </span>
              <span className="card-main">
                {/* head：复选框 + 期刊徽标 + 标题 + 星标/更多 */}
                <span className="card-head">
                  {selectionMode && <button
                    type="button"
                    aria-label={selected ? "取消选择" : "选择"}
                    onPointerDown={(e) => {
                      if (e.button !== 0 || !e.isPrimary) return;
                      e.preventDefault();
                      e.stopPropagation();
                      onSelectionDragStart(paper.id, selected);
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (e.detail === 0) onToggle(paper.id);
                    }}
                    className="checkbox touch-none"
                  >
                    {selected && <Check className="icon" strokeWidth={3} />}
                  </button>}

                  <VenueBadge venue={paper.venue} sourceUrl={paper.source_url} iconUrl={paper.source_icon_url} status={status} />

                  {isRenaming ? (
                    <div className="card-title">
                      <RenameInput
                        initialValue={paper.title}
                        width={Math.min(400, Math.max(180, paper.title.length * 14))}
                        onCommit={(v) => onCommitRename(paper, v)}
                        onCancel={onCancelRename}
                      />
                    </div>
                  ) : (
                    <h3 className="card-title">
                      {paperTitle(paper,"library",prefs)}
                    </h3>
                  )}

                  {/* 星标：独立响应，不触发选择 */}
                  <IconTooltip label={paper.starred ? "取消星标" : "添加星标"} className={cn("star", paper.starred && "is-on")}><button
                    type="button"
                    aria-label={paper.starred ? "取消星标" : "添加星标"}
                    aria-pressed={paper.starred}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleStar(paper);
                    }}
                  >
                    <Star className="icon" strokeWidth={1.8} />
                  </button></IconTooltip>

                  {/* ⋯ 更多菜单（与右键菜单同构） */}
                  <IconTooltip label="更多操作">
                  <MenuPrimitive.Root>
                    <MenuPrimitive.Trigger
                      render={
                        <button
                          type="button"
                          aria-label="更多操作"
                          className="icon-btn"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MoreHorizontal className="icon" />
                        </button>
                      }
                    />
                    <MenuPrimitive.Portal>
                      <MenuPrimitive.Positioner
                        align="end"
                        alignOffset={0}
                        sideOffset={4}
                        className={MENU_POSITIONER}
                      >
                        <MenuPrimitive.Popup className={MENU_POPUP}>
                          <PaperMenuItems
                            Item={MenuPrimitive.Item}
                            actions={menuActions}
                            selectionMode={selectionMode}
                            planMenuSlot={renderPlanSubmenu(
                              MenuPrimitive as unknown as PlanMenuPrimitives,
                            )}
                          />
                        </MenuPrimitive.Popup>
                      </MenuPrimitive.Positioner>
                    </MenuPrimitive.Portal>
                  </MenuPrimitive.Root>
                  </IconTooltip>
                </span>

                <span className="card-meta">{paper.authors}</span>
                {paper.venue && (
                  <span className="card-venue">
                    {paper.venue}{paper.year ? ` ${paper.year}` : ""}
                  </span>
                )}

                {progress && <div role="progressbar" aria-valuenow={Math.round(percentRef.current)} aria-valuemin={0} aria-valuemax={100} aria-label="解析进度" className="parse-progress"><div className="parse-progress-bar" style={{ width: `${percentRef.current}%` }} /></div>}

                {/* foot：低强调的解析状态 + 归属文件夹（最多 3 个，点击跳转） */}
                <span className="card-foot">
                  <span className={st.className}>
                    {st.label}
                  </span>
                  {/* 阅读计划截止日期 pill：逾期未读用错误色 */}
                  {duePill && (
                    <span
                      className={cn(
                        "chip",
                        duePill.tone === "red"
                          ? "chip-error"
                          : duePill.tone === "amber"
                            ? "chip-warn"
                            : "chip-due",
                      )}
                    >
                      <CalendarClock className="icon" strokeWidth={1.8} />
                      {duePill.text}
                    </span>
                  )}
                  {!hasPdf && (
                    <span className="chip chip-warn">
                      缺少 PDF
                    </span>
                  )}
                  {hasPdf && paper.parse_status !== "ready" && (
                    <button
                      type="button"
                      disabled={parsing}
                      onClick={(e) => {
                        e.stopPropagation();
                        void onParse(paper.id);
                      }}
                      className="link"
                    >
                      {parsing
                        ? "解析中…"
                        : paper.parse_status === "failed"
                          ? "重新解析"
                          : "解析"}
                    </button>
                  )}
                  {paperFolders.slice(0, 3).map((f) => {
                    const c = folderColor(f.color);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        title={f.tags.length > 0 ? `${f.name} · ${f.tags.join(" / ")}` : f.name}
                        onClick={(e) => {
                          e.stopPropagation();
                          onJumpToFolder(f.id);
                        }}
                        className="folder-chip"
                      >
                        <i style={{ "--c": c.swatch } as CSSProperties} />
                        <span className="truncate">{f.name}</span>
                      </button>
                    );
                  })}
                  {paperFolders.length > 3 && (
                    <span className="is-none">
                      +{paperFolders.length - 3}
                    </span>
                  )}
                  <span className="card-time">{paper.last_read_at ? formatTime(paper.last_read_at) : "—"}</span>
                </span>
              </span>
            </div>
          </div>
        }
      />
      <ContextMenuPrimitive.Portal>
        <ContextMenuPrimitive.Positioner alignOffset={4} className={MENU_POSITIONER}>
          <ContextMenuPrimitive.Popup className={CONTEXT_MENU_POPUP}>
            <PaperMenuItems
              Item={ContextMenuPrimitive.Item}
              actions={menuActions}
              selectionMode={selectionMode}
              planMenuSlot={renderPlanSubmenu(
                ContextMenuPrimitive as unknown as PlanMenuPrimitives,
              )}
            />
          </ContextMenuPrimitive.Popup>
        </ContextMenuPrimitive.Positioner>
      </ContextMenuPrimitive.Portal>
    </ContextMenuPrimitive.Root>
  );
}
