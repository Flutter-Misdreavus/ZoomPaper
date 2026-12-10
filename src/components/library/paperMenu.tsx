/**
 * 论文操作菜单共享项：右键上下文菜单与「⋯」下拉菜单复用同一组动作。
 * Item 为 Base UI 的 Menu.Item 或 ContextMenu.Item（二者 props 兼容）。
 */
import {
  BookOpen,
  Check,
  FolderMinus,
  FolderPlus,
  Pencil,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  MENU_CHECK,
  MENU_ITEM,
  MENU_ITEM_DANGER,
  MENU_SEP,
  MENU_TEXT,
} from "@/lib/uiClasses";
import type { ReadingStatus } from "@/lib/api";

const STATUS_ITEMS: [ReadingStatus, string][] = [
  ["unread", "标记为未读"],
  ["reading", "标记为在读"],
  ["read", "标记为已读"],
];

/** 旧版状态圆点：菜单项已改用 `.menu-check`，此组件仅保留给既有测试，不再被菜单使用。 */
export function StatusDot({ status }: { status: ReadingStatus }) {
  if (status === "read") {
    return (
      <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center">
        <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-zp-tertiary text-white">
          <Check className="h-2.5 w-2.5" strokeWidth={3} />
        </span>
      </span>
    );
  }
  return (
    <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center">
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          status === "unread" && "bg-zp-primary",
          status === "reading" && "bg-amber-500",
        )}
      />
    </span>
  );
}

export interface PaperMenuActions {
  onOpen: () => void;
  onRename: () => void;
  /** 以目标论文（或当前多选）打开归属面板 */
  onPickFolder: () => void;
  /** 仅文件夹视图下出现：从当前文件夹移除归属 */
  onRemoveFromCurrentFolder?: () => void;
  /** 标记阅读状态 */
  onSetStatus: (status: ReadingStatus) => void;
  /** 当前阅读状态（用于高亮菜单项） */
  currentStatus: ReadingStatus;
  onDelete: () => void;
}

type MenuItemLike = React.ComponentType<{
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
}>;

export function PaperMenuItems({
  Item,
  actions,
  planMenuSlot,
  selectionMode = false,
}: {
  Item: MenuItemLike;
  actions: PaperMenuActions;
  /** 「加入阅读计划」子菜单插槽（由 PaperCard 按具体菜单原语构建） */
  planMenuSlot?: React.ReactNode;
  /** 多选时隐藏只能作用于单篇论文的操作。 */
  selectionMode?: boolean;
}) {
  return (
    <>
      {!selectionMode && <>
        <Item className={MENU_ITEM} onClick={actions.onOpen}>
          <BookOpen className="icon" />
          <span className={MENU_TEXT}>打开</span>
        </Item>
        <Item className={MENU_ITEM} onClick={actions.onRename}>
          <Pencil className="icon" />
          <span className={MENU_TEXT}>重命名</span>
        </Item>
      </>}
      <Item className={MENU_ITEM} onClick={actions.onPickFolder}>
        <FolderPlus className="icon" />
        <span className={MENU_TEXT}>添加到文件夹…</span>
      </Item>
      {!selectionMode && actions.onRemoveFromCurrentFolder && (
        <Item className={MENU_ITEM} onClick={actions.onRemoveFromCurrentFolder}>
          <FolderMinus className="icon" />
          <span className={MENU_TEXT}>从当前文件夹移除</span>
        </Item>
      )}
      <div className={MENU_SEP} />
      {!selectionMode && planMenuSlot}
      {STATUS_ITEMS.map(([status, label]) => (
        <Item
          key={status}
          className={cn(MENU_ITEM, actions.currentStatus === status && "is-checked")}
          onClick={() => actions.onSetStatus(status)}
        >
          <span className={MENU_CHECK}>
            <Check className="icon" strokeWidth={2.4} />
          </span>
          <span className={MENU_TEXT}>{label}</span>
        </Item>
      ))}
      <div className={MENU_SEP} />
      <Item
        className={MENU_ITEM_DANGER}
        onClick={actions.onDelete}
      >
        <Trash2 className="icon" />
        <span className={MENU_TEXT}>删除</span>
      </Item>
    </>
  );
}
