/**
 * 批量操作栏（BulkBar）：选中 ≥1 篇论文时浮现。
 * 入场动画由 styles.css 的 .zp-bulk-bar 类提供，退出由外层 AnimatePresence 控制；
 * 位置与外观由主题文件决定。
 */
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { motion, useReducedMotion } from "motion/react";
import { BookOpen, BookCheck, CircleDot, Download, FolderPlus, Trash2, X } from "lucide-react";
import type { ReadingStatus } from "@/lib/api";
import { IconTooltip } from "@/components/ui/icon-tooltip";
import { MENU_POPUP, MENU_POSITIONER, MENU_TEXT } from "@/lib/uiClasses";

const STATUS_LABELS: Record<ReadingStatus, string> = {
  unread: "未读",
  reading: "在读",
  read: "已读",
};

interface Props {
  count: number;
  onOpen?: () => void;
  /** 一键标记已读 */
  onMarkRead: () => void;
  /** 标记状态菜单：未读 / 在读 / 已读 */
  onSetStatus: (status: ReadingStatus) => void;
  /** 添加到文件夹 */
  onPickFolder: () => void;
  /** 单篇导出阅读笔记；多选时禁用，避免连续弹出保存窗口 */
  onExport: () => void;
  onDelete: () => void;
  /** 关闭（清空选择） */
  onClose: () => void;
}

export function BulkBar({
  count,
  onOpen,
  onMarkRead,
  onSetStatus,
  onPickFolder,
  onExport,
  onDelete,
  onClose,
}: Props) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      exit={{
        opacity: 0,
        y: reduceMotion ? 0 : -4,
        transition: { duration: 0.15, ease: [0.23, 1, 0.32, 1] },
      }}
      className="bulk-bar zp-bulk-bar"
      role="toolbar"
      aria-label="批量操作"
    >
      {/* 左区：计数 */}
      <span className="bulk-count">
        {count} 篇
      </span>
      <span className="bulk-sep" aria-hidden />

      {onOpen && <IconTooltip label="在标签页打开所选论文"><button aria-label="在标签页打开所选论文" className="icon-btn" onClick={onOpen}><BookOpen className="icon" /></button></IconTooltip>}
      {/* 中区：操作按钮组 */}
      <IconTooltip label="标记已读"><button type="button" className="icon-btn" onClick={onMarkRead} aria-label="标记已读">
        <BookCheck className="icon" />
      </button></IconTooltip>

      <IconTooltip label="修改阅读状态">
      <MenuPrimitive.Root>
        <MenuPrimitive.Trigger
          render={
            <button type="button" className="icon-btn" aria-label="修改阅读状态">
              <CircleDot className="icon" />
            </button>
          }
        />
        <MenuPrimitive.Portal>
          <MenuPrimitive.Positioner align="start" alignOffset={0} sideOffset={4} className={MENU_POSITIONER}>
            <MenuPrimitive.Popup className={MENU_POPUP}>
              {(Object.keys(STATUS_LABELS) as ReadingStatus[]).map((s) => (
                <MenuPrimitive.Item
                  key={s}
                  className="menu-item"
                  onClick={() => onSetStatus(s)}
                >
                  <span className={MENU_TEXT}>{STATUS_LABELS[s]}</span>
                </MenuPrimitive.Item>
              ))}
            </MenuPrimitive.Popup>
          </MenuPrimitive.Positioner>
        </MenuPrimitive.Portal>
      </MenuPrimitive.Root>
      </IconTooltip>

      <IconTooltip label="添加到文件夹"><button type="button" className="icon-btn" onClick={onPickFolder} aria-label="添加到文件夹">
        <FolderPlus className="icon" />
      </button></IconTooltip>

      <IconTooltip label={count === 1 ? "导出阅读笔记" : "每次请选择一篇论文导出笔记"}>
      <button
        type="button"
        className="icon-btn"
        onClick={onExport}
        disabled={count !== 1}
        aria-label="导出阅读笔记"
      >
        <Download className="icon" />
      </button>
      </IconTooltip>

      {/* 删除：危险操作 */}
      <IconTooltip label="删除所选论文">
      <button
        type="button"
        className="icon-btn is-danger"
        onClick={onDelete}
        aria-label="删除所选论文"
      >
        <Trash2 className="icon" />
      </button>
      </IconTooltip>

      {/* 右区：关闭（清空选择） */}
      <IconTooltip label="清空选择">
      <button
        type="button"
        aria-label="清空选择"
        onClick={onClose}
        className="icon-btn"
      >
        <X className="icon" />
      </button>
      </IconTooltip>
    </motion.div>
  );
}
