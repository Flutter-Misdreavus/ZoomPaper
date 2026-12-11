import { usePreferences, paperTitle } from "@/lib/preferences";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu";
import { useState, type CSSProperties } from "react";
import { Check, Loader2, MoreHorizontal, Star } from "lucide-react";
import { cn, formatTime } from "@/lib/utils";
import { folderColor } from "@/lib/folderColors";
import {
  CONTEXT_MENU_POPUP,
  MENU_POPUP,
  MENU_POSITIONER,
} from "@/lib/uiClasses";
import type { Folder, Paper, ReadingPlan, ReadingStatus } from "@/lib/api";
import { PaperMenuItems, type PaperMenuActions } from "./paperMenu";
import { PlanSubmenu, type PlanMenuPrimitives } from "./planMenu";
import { IconTooltip } from "@/components/ui/icon-tooltip";
import { useLongPressSelection } from "@/hooks/useLongPressSelection";
import { VenueBadge } from "./VenueBadge";
import { RenameInput } from "./RenameInput";
import { PaperThumb } from "./PaperThumb";
import { getReadingProgress } from "@/lib/readingProgress";

export interface PaperTableProps {
  papers: Paper[];
  folders: Folder[];
  plans: ReadingPlan[];
  selectedIds: ReadonlySet<string>;
  selectionMode: boolean;
  onLongPress: (paperId: string) => void;
  focusedId: string | null;
  currentFolderId: string | null;
  parsingId: string | null;
  onFocus: (paper: Paper) => void;
  onToggle: (paperId: string) => void;
  onSelectionDragStart: (paperId: string, selected: boolean) => void;
  onSelectionDragEnter: (paperId: string) => void;
  onOpen: (paperId: string) => void;
  onRename: (paper: Paper) => void;
  renamingId: string | null;
  onCommitRename: (paper: Paper, title: string) => void;
  onCancelRename: () => void;
  onPickFolder: (paper: Paper) => void;
  onSetStatus: (paper: Paper, status: ReadingStatus) => void;
  onBulkSetStatus: (status: ReadingStatus) => void;
  onBulkDelete: () => void;
  onPlanQuickAdd: (paper: Paper, planId: string | null, dueTs: number | null) => void;
  onPlanRemove: (paper: Paper, planId: string) => void;
  onPlanCustomDate: (paper: Paper, planId: string | null) => void;
  onToggleStar: (paper: Paper) => void;
  onParse: (paperId: string) => void;
  onDelete: (paper: Paper) => void;
  onRemoveFromCurrentFolder: (paper: Paper) => void;
}

function readingStatusOf(s: string): ReadingStatus {
  return s === "unread" || s === "reading" || s === "read" ? s : "unread";
}

export function PaperTable(props: PaperTableProps) {
  const prefs=usePreferences();
  const folderById = new Map(props.folders.map((folder) => [folder.id, folder]));
  const [targetPlans, setTargetPlans] = useState<Record<string, string>>({});
  const longPress = useLongPressSelection((paperId) => {
    props.onLongPress(paperId);
    props.onSelectionDragStart(paperId, props.selectedIds.has(paperId));
  });

  return (
    <div className={cn("paper-table", props.selectionMode && "is-selecting")} role="table">
      <div className="paper-head">
        {props.selectionMode && <span className="col-check" />}
        <span className="col-title">标题</span>
        <span className="col-venue">期刊 / 会议</span>
        <span className="col-folder">文件夹</span>
        <span className="col-read">最后阅读</span>
        <span className="col-more" />
      </div>
      <div>
        {props.papers.map((paper) => {
          const selected = props.selectedIds.has(paper.id);
          const focused = props.focusedId === paper.id;
          const paperFolders = paper.folder_ids.map((id) => folderById.get(id)).filter((f): f is Folder => Boolean(f));
          const containingPlan = props.plans.find((p) => p.type === "papers" && p.items.some((item) => item.paper_id === paper.id)) ?? null;
          const activePlans = props.plans.filter((p) => p.type === "papers" && p.active);
          const effectivePlan = containingPlan ?? activePlans.find((plan) => plan.id === targetPlans[paper.id]) ?? activePlans[0] ?? null;
          const useBulkActions = props.selectionMode && selected;
          const actions: PaperMenuActions = {
            onOpen: () => props.onOpen(paper.id),
            onRename: () => props.onRename(paper),
            onPickFolder: () => props.onPickFolder(paper),
            onRemoveFromCurrentFolder: props.currentFolderId ? () => props.onRemoveFromCurrentFolder(paper) : undefined,
            onSetStatus: (status) => useBulkActions ? props.onBulkSetStatus(status) : props.onSetStatus(paper, status),
            currentStatus: paper.reading_status as ReadingStatus,
            onDelete: () => useBulkActions ? props.onBulkDelete() : props.onDelete(paper),
          };
          const status = readingStatusOf(paper.reading_status);
          const progress = getReadingProgress(paper);
          // 状态环：未读 0 / 已读 1 / 在读取真实进度（未知时按 0，另有 is-indeterminate）
          const ringProgress = status === "unread" ? 0 : status === "read" ? 1 : progress ?? 0;
          const meta = [paper.authors, [paper.venue, paper.year].filter(Boolean).join(" ")].filter(Boolean).join(" · ");

          return (
            <ContextMenuPrimitive.Root key={paper.id}>
              <ContextMenuPrimitive.Trigger render={<div
              role="row"
              data-paper-item
              tabIndex={0}
              aria-selected={props.selectionMode ? selected : focused}
              {...longPress.bind(paper.id)}
              onContextMenu={(event) => { if (longPress.suppressContextMenu(paper.id)) event.preventDefault(); }}
              onClick={(event) => {
                if (longPress.consumeClick(paper.id)) { event.preventDefault(); event.stopPropagation(); return; }
                if (props.selectionMode) props.onToggle(paper.id);
                else props.onFocus(paper);
              }}
              onDoubleClick={() => { if (!props.selectionMode) props.onOpen(paper.id); }}
              onPointerEnter={() => { if (props.selectionMode) props.onSelectionDragEnter(paper.id); }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  if (props.selectionMode) props.onToggle(paper.id);
                  else props.onOpen(paper.id);
                }
                if (event.key === " " && !event.repeat) {
                  event.preventDefault();
                  if (props.selectionMode) props.onToggle(paper.id);
                  else props.onLongPress(paper.id);
                }
              }}
              className={cn(
                "paper-row select-none",
                `is-${status}`,
                !props.selectionMode && focused && "is-focused",
                selected && "is-checked",
              )}
            />}>
              {props.selectionMode && <span className="col-check" role="cell">
                <button
                  type="button"
                  aria-label={selected ? "取消选择" : "选择论文"}
                  onPointerDown={(event) => {
                    if (event.button !== 0 || !event.isPrimary) return;
                    event.preventDefault();
                    event.stopPropagation();
                    props.onSelectionDragStart(paper.id, selected);
                  }}
                  onClick={(event) => {
                    event.stopPropagation();
                    // 键盘触发的 click 没有 pointerdown，仍保留完整键盘可访问性。
                    if (event.detail === 0) props.onToggle(paper.id);
                  }}
                  className="checkbox touch-none"
                >
                  {selected && <Check className="icon" strokeWidth={3} />}
                </button>
              </span>}

              <span className="col-title" role="cell">
                <PaperThumb paper={paper} />
                <span className="title-stack">
                  <span className="title-line">
                    <span className="status-ring" style={{ "--p": ringProgress } as CSSProperties} />
                    <VenueBadge venue={paper.venue} sourceUrl={paper.source_url} iconUrl={paper.source_icon_url} compact status={status} />
                    {props.renamingId === paper.id ? (
                      <RenameInput
                        initialValue={paper.title}
                        width={Math.min(420, Math.max(180, paper.title.length * 12))}
                        onCommit={(title) => props.onCommitRename(paper, title)}
                        onCancel={props.onCancelRename}
                      />
                    ) : (
                      <span className="paper-title">{paperTitle(paper,"library",prefs)}</span>
                    )}
                    {!paper.pdf_path?.trim() && (
                      <span className="chip chip-warn">
                        缺少 PDF
                      </span>
                    )}
                    {props.parsingId === paper.id && (
                      <span className="chip chip-info">
                        <Loader2 className="icon animate-spin" />
                        解析中
                      </span>
                    )}
                    {paper.parse_status === "failed" && (
                      <span className="chip chip-error">
                        解析失败
                      </span>
                    )}
                    <IconTooltip label={paper.starred ? "取消收藏" : "收藏论文"} className={cn("star", paper.starred && "is-on")}>
                      <button
                        type="button"
                        aria-label={paper.starred ? "取消收藏" : "收藏论文"}
                        aria-pressed={paper.starred}
                        onClick={(event) => {
                          event.stopPropagation();
                          props.onToggleStar(paper);
                        }}
                      >
                        <Star className="icon" />
                      </button>
                    </IconTooltip>
                  </span>
                  <span className="title-meta">{meta}</span>
                  <span className={cn("progress", status === "reading" && progress == null && "is-indeterminate")}>
                    {progress != null ? <i style={{ width: `${Math.round(progress * 100)}%` }} /> : <i />}
                  </span>
                </span>
              </span>
              <span className="col-venue" role="cell">{paper.venue || "—"}</span>
              <span className="col-folder" role="cell">
                {paperFolders.length === 0 ? <span className="is-none">—</span> : paperFolders.slice(0, 2).map((folder) => (
                  <span key={folder.id} title={folder.name} className="folder-chip">
                    <i style={{ "--c": folderColor(folder.color).swatch } as CSSProperties} />
                    <span className="truncate">{folder.name}</span>
                  </span>
                ))}
              </span>
              <span className="col-read" role="cell">{paper.last_read_at ? formatTime(paper.last_read_at) : "—"}</span>
              <span className="col-more" role="cell"><IconTooltip label="更多操作"><MenuPrimitive.Root>
                <MenuPrimitive.Trigger render={<button type="button" aria-label="更多操作" onClick={(event) => event.stopPropagation()} className="icon-btn"><MoreHorizontal className="icon" /></button>} />
                <MenuPrimitive.Portal>
                  <MenuPrimitive.Positioner align="end" sideOffset={4} className={MENU_POSITIONER}>
                    <MenuPrimitive.Popup className={MENU_POPUP}>
                      <PaperMenuItems
                        Item={MenuPrimitive.Item}
                        actions={actions}
                        selectionMode={props.selectionMode}
                        planMenuSlot={<PlanSubmenu
                          P={MenuPrimitive as unknown as PlanMenuPrimitives}
                          activePlans={activePlans}
                          containingPlan={containingPlan}
                          targetPlanId={effectivePlan?.id ?? null}
                          onSelectTarget={(planId) => setTargetPlans((current) => ({ ...current, [paper.id]: planId }))}
                          onQuickDate={(due) => props.onPlanQuickAdd(paper, effectivePlan?.id ?? null, due)}
                          onCustomDate={() => props.onPlanCustomDate(paper, effectivePlan?.id ?? null)}
                          onRemove={containingPlan ? () => props.onPlanRemove(paper, containingPlan.id) : null}
                        />}
                      />
                    </MenuPrimitive.Popup>
                  </MenuPrimitive.Positioner>
                </MenuPrimitive.Portal>
              </MenuPrimitive.Root></IconTooltip></span>
              </ContextMenuPrimitive.Trigger>
              <ContextMenuPrimitive.Portal>
                <ContextMenuPrimitive.Positioner alignOffset={4} className={MENU_POSITIONER}>
                  <ContextMenuPrimitive.Popup className={CONTEXT_MENU_POPUP}>
                    <PaperMenuItems
                      Item={ContextMenuPrimitive.Item}
                      actions={actions}
                      selectionMode={props.selectionMode}
                      planMenuSlot={<PlanSubmenu
                        P={ContextMenuPrimitive as unknown as PlanMenuPrimitives}
                        activePlans={activePlans}
                        containingPlan={containingPlan}
                        targetPlanId={effectivePlan?.id ?? null}
                        onSelectTarget={(planId) => setTargetPlans((current) => ({ ...current, [paper.id]: planId }))}
                        onQuickDate={(due) => props.onPlanQuickAdd(paper, effectivePlan?.id ?? null, due)}
                        onCustomDate={() => props.onPlanCustomDate(paper, effectivePlan?.id ?? null)}
                        onRemove={containingPlan ? () => props.onPlanRemove(paper, containingPlan.id) : null}
                      />}
                    />
                  </ContextMenuPrimitive.Popup>
                </ContextMenuPrimitive.Positioner>
              </ContextMenuPrimitive.Portal>
            </ContextMenuPrimitive.Root>
          );
        })}
      </div>
    </div>
  );
}
