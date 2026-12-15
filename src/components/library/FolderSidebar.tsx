/**
 * 文件夹侧边栏（FolderSidebar）：全部论文 / 收藏 / 未分类 / 回收站 + 文件夹树 + 底部新建文件夹。
 * 保留右键菜单、内联重命名、拖拽归类；外观由主题文件决定。
 */
import { useRef, useState, type CSSProperties } from "react";
import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu";
import { IconTooltip } from "@/components/ui/icon-tooltip";
import {
  ChevronRight,
  FileText,
  Folder as FolderIcon,
  FolderOpen,
  FolderPlus,
  Library as LibraryIcon,
  Pencil,
  Palette,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { folderColor } from "@/lib/folderColors";
import {
  CONTEXT_MENU_POPUP,
  MENU_ITEM,
  MENU_ITEM_DANGER,
  MENU_POSITIONER,
  MENU_SEP,
  MENU_TEXT,
} from "@/lib/uiClasses";
import {
  buildFolderTree,
  folderPaperCount,
  readDragPaperIds,
  type FolderNode,
  type LibraryView,
} from "@/lib/folders";
import type { Folder, Paper } from "@/lib/api";
import { RenameInput } from "./RenameInput";

export interface FolderSidebarProps {
  folders: Folder[];
  papers: Paper[];
  view: LibraryView;
  onSelectView: (v: LibraryView) => void;
  expanded: Set<string>;
  onToggleExpand: (id: string) => void;
  renaming: { kind: "folder"; id: string } | null;
  onStartRename: (folder: Folder) => void;
  onCommitRename: (folder: Folder, name: string) => void;
  onCancelRename: () => void;
  onCreateSubfolder: (parentId: string) => void;
  onEditFolder: (folder: Folder) => void;
  onDeleteFolder: (folder: Folder) => void;
  /** 拖拽投放：folderId 为目标文件夹；null = 未分类（移除全部归属） */
  onDropPapers: (paperIds: string[], folderId: string | null) => void;
}

/** 拖拽高亮：用 enter/leave 计数避免子元素间闪烁 */
function useDropHighlight(onDrop: (ids: string[]) => void) {
  const [active, setActive] = useState(false);
  const depth = useRef(0);
  return {
    active,
    handlers: {
      onDragEnter: (e: React.DragEvent) => {
        e.preventDefault();
        depth.current += 1;
        setActive(true);
      },
      onDragLeave: () => {
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) setActive(false);
      },
      onDragOver: (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
      },
      onDrop: (e: React.DragEvent) => {
        e.preventDefault();
        depth.current = 0;
        setActive(false);
        const ids = readDragPaperIds(e.dataTransfer);
        if (ids.length) onDrop(ids);
      },
    },
  };
}

/** 文件夹行：语义 class + 状态类（is-active / is-drop-target），外观由主题决定 */
function folderRowClass(isActive: boolean, dropActive: boolean) {
  return cn("side-item folder-row", isActive && "is-active", dropActive && "is-drop-target");
}

interface FolderRowProps {
  node: FolderNode;
  depth: number;
  papers: Paper[];
  view: LibraryView;
  onSelectView: (v: LibraryView) => void;
  expanded: Set<string>;
  onToggleExpand: (id: string) => void;
  renaming: { kind: "folder"; id: string } | null;
  onStartRename: (folder: Folder) => void;
  onCommitRename: (folder: Folder, name: string) => void;
  onCancelRename: () => void;
  onCreateSubfolder: (parentId: string) => void;
  onEditFolder: (folder: Folder) => void;
  onDeleteFolder: (folder: Folder) => void;
  onDropPapers: (paperIds: string[], folderId: string | null) => void;
}

function FolderRow({
  node,
  depth,
  papers,
  view,
  onSelectView,
  expanded,
  onToggleExpand,
  renaming,
  onStartRename,
  onCommitRename,
  onCancelRename,
  onCreateSubfolder,
  onEditFolder,
  onDeleteFolder,
  onDropPapers,
}: FolderRowProps) {
  const f = node.folder;
  const c = folderColor(f.color);
  const hasChildren = node.children.length > 0;
  const isOpen = expanded.has(f.id);
  const isActive = view.type === "folder" && view.folderId === f.id;
  const count = folderPaperCount(papers, f.id);
  const isRenaming = renaming?.kind === "folder" && renaming.id === f.id;
  const drop = useDropHighlight((ids) => onDropPapers(ids, f.id));
  const tagTitle = f.tags.length > 0 ? f.tags.join(" · ") : undefined;

  return (
    <div className="folder-node">
      <ContextMenuPrimitive.Root>
        <ContextMenuPrimitive.Trigger
          render={
            <div
              {...drop.handlers}
              title={tagTitle}
              onClick={() => onSelectView({ type: "folder", folderId: f.id })}
              className={folderRowClass(isActive, drop.active)}
              style={{ "--depth": depth } as CSSProperties}
            >
              {hasChildren ? (
                <IconTooltip label={isOpen ? "收起文件夹" : "展开文件夹"} side="right"><button
                  type="button"
                  aria-label={isOpen ? "收起" : "展开"}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleExpand(f.id);
                  }}
                  className={cn("folder-twisty", isOpen && "is-open")}
                >
                  <ChevronRight className="icon" />
                </button></IconTooltip>
              ) : (
                <span className="folder-twisty is-leaf" />
              )}
              {isRenaming ? (
                <RenameInput
                  initialValue={f.name}
                  width={140}
                  onCommit={(v) => onCommitRename(f, v)}
                  onCancel={onCancelRename}
                />
              ) : (
                <>
                  <span className="folder-icon" style={{ "--c": c.swatch } as CSSProperties}>
                    {isOpen && hasChildren ? (
                      <FolderOpen className="icon" />
                    ) : (
                      <FolderIcon className="icon" />
                    )}
                  </span>
                  <span className="side-name">{f.name}</span>
                  {f.tags.length > 0 && <span className="side-tag">{f.tags[0]}</span>}
                  <span className="side-count">{count}</span>
                </>
              )}
            </div>
          }
        />
        <ContextMenuPrimitive.Portal>
          <ContextMenuPrimitive.Positioner alignOffset={4} className={MENU_POSITIONER}>
            <ContextMenuPrimitive.Popup className={CONTEXT_MENU_POPUP}>
              <ContextMenuPrimitive.Item
                className={MENU_ITEM}
                onClick={() => onCreateSubfolder(f.id)}
              >
                <FolderPlus className="icon" />
                <span className={MENU_TEXT}>新建子文件夹</span>
              </ContextMenuPrimitive.Item>
              <ContextMenuPrimitive.Item
                className={MENU_ITEM}
                onClick={() => onStartRename(f)}
              >
                <Pencil className="icon" />
                <span className={MENU_TEXT}>重命名</span>
              </ContextMenuPrimitive.Item>
              <ContextMenuPrimitive.Item
                className={MENU_ITEM}
                onClick={() => onEditFolder(f)}
              >
                <Palette className="icon" />
                <span className={MENU_TEXT}>颜色与标签…</span>
              </ContextMenuPrimitive.Item>
              <div className={MENU_SEP} />
              <ContextMenuPrimitive.Item
                className={MENU_ITEM_DANGER}
                onClick={() => onDeleteFolder(f)}
              >
                <Trash2 className="icon" />
                <span className={MENU_TEXT}>删除文件夹</span>
              </ContextMenuPrimitive.Item>
            </ContextMenuPrimitive.Popup>
          </ContextMenuPrimitive.Positioner>
        </ContextMenuPrimitive.Portal>
      </ContextMenuPrimitive.Root>

      {isOpen && hasChildren && (
        <div className="folder-children">
          {node.children.map((child) => (
            <FolderRow
              key={child.folder.id}
              node={child}
              depth={depth + 1}
              papers={papers}
              view={view}
              onSelectView={onSelectView}
              expanded={expanded}
              onToggleExpand={onToggleExpand}
              renaming={renaming}
              onStartRename={onStartRename}
              onCommitRename={onCommitRename}
              onCancelRename={onCancelRename}
              onCreateSubfolder={onCreateSubfolder}
              onEditFolder={onEditFolder}
              onDeleteFolder={onDeleteFolder}
              onDropPapers={onDropPapers}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/** 通用侧栏条目（全部论文 / 未分类） */
interface DropHandlers {
  onDragEnter: React.DragEventHandler<HTMLButtonElement>;
  onDragLeave: React.DragEventHandler<HTMLButtonElement>;
  onDragOver: React.DragEventHandler<HTMLButtonElement>;
  onDrop: React.DragEventHandler<HTMLButtonElement>;
}

function SidebarEntry({
  icon,
  label,
  count,
  active,
  dropActive,
  onClick,
  handlers,
  onCreateFolder,
}: {
  icon: React.ReactNode;
  label: string;
  count: number;
  active: boolean;
  dropActive?: boolean;
  onClick: () => void;
  handlers?: DropHandlers;
  onCreateFolder?: () => void;
}) {
  const entry = (
    <button
      type="button"
      onClick={onClick}
      {...handlers}
      className={cn("side-item", active && "is-active", dropActive && "is-drop-target")}
    >
      <span className="side-icon">{icon}</span>
      <span className="side-name">{label}</span>
      <span className="side-count">{count}</span>
    </button>
  );
  if (!onCreateFolder) return entry;
  return (
    <ContextMenuPrimitive.Root>
      <ContextMenuPrimitive.Trigger render={entry} />
      <ContextMenuPrimitive.Portal>
        <ContextMenuPrimitive.Positioner alignOffset={4} className={MENU_POSITIONER}>
          <ContextMenuPrimitive.Popup className={CONTEXT_MENU_POPUP}>
            <ContextMenuPrimitive.Item className={MENU_ITEM} onClick={onCreateFolder}>
              <FolderPlus className="icon" />
              <span className={MENU_TEXT}>新建文件夹</span>
            </ContextMenuPrimitive.Item>
          </ContextMenuPrimitive.Popup>
        </ContextMenuPrimitive.Positioner>
      </ContextMenuPrimitive.Portal>
    </ContextMenuPrimitive.Root>
  );
}

export function FolderSidebar(props: FolderSidebarProps) {
  const {
    folders,
    papers,
    view,
    onSelectView,
    expanded,
    onToggleExpand,
    renaming,
    onStartRename,
    onCommitRename,
    onCancelRename,
    onCreateSubfolder,
    onEditFolder,
    onDeleteFolder,
    onDropPapers,
  } = props;

  const tree = buildFolderTree(folders);
  const activePapers = papers.filter((paper) => paper.deleted_at == null);
  const trashCount = papers.length - activePapers.length;
  const uncategorizedCount = activePapers.filter((p) => p.folder_ids.length === 0).length;
  const starredCount = activePapers.filter((p) => p.starred).length;
  const allDrop = useDropHighlight((ids) => onDropPapers(ids, null));

  return (
    <aside className="folder-sidebar" aria-label="论文分类">
      <div className="flex-1 overflow-y-auto">
        <div className="sidebar-section">
          <SidebarEntry
            icon={<LibraryIcon className="icon" />}
            label="全部论文"
            count={activePapers.length}
            active={view.type === "all"}
            onClick={() => onSelectView({ type: "all" })}
            onCreateFolder={() => onCreateSubfolder("__root__")}
          />
          <SidebarEntry
            icon={<Star className="icon" />}
            label="收藏"
            count={starredCount}
            active={view.type === "starred"}
            onClick={() => onSelectView({ type: "starred" })}
            onCreateFolder={() => onCreateSubfolder("__root__")}
          />
          <SidebarEntry
            icon={<FileText className="icon" />}
            label="未分类"
            count={uncategorizedCount}
            active={view.type === "uncategorized"}
            dropActive={allDrop.active}
            onClick={() => onSelectView({ type: "uncategorized" })}
            handlers={allDrop.handlers}
          />
          <SidebarEntry
            icon={<Trash2 className="icon" />}
            label="回收站"
            count={trashCount}
            active={view.type === "trash"}
            onClick={() => onSelectView({ type: "trash" })}
          />
        </div>

        <div className="sidebar-section">
          <div className="sidebar-label">文件夹</div>
          {tree.map((node) => (
            <FolderRow
              key={node.folder.id}
              node={node}
              depth={0}
              papers={activePapers}
              view={view}
              onSelectView={onSelectView}
              expanded={expanded}
              onToggleExpand={onToggleExpand}
              renaming={renaming}
              onStartRename={onStartRename}
              onCommitRename={onCommitRename}
              onCancelRename={onCancelRename}
              onCreateSubfolder={onCreateSubfolder}
              onEditFolder={onEditFolder}
              onDeleteFolder={onDeleteFolder}
              onDropPapers={onDropPapers}
            />
          ))}
        </div>
      </div>

      <IconTooltip label="新建文件夹" side="right">
        <button
          type="button"
          onClick={() => onCreateSubfolder("__root__")}
          aria-label="新建文件夹"
          className="sidebar-add"
        >
          <Plus className="icon" />
        </button>
      </IconTooltip>
    </aside>
  );
}
