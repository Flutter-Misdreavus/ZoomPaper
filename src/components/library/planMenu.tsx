/**
 * 「加入阅读计划」子菜单：参考苹果提醒事项，加入时顺手定日期。
 * Menu 与 ContextMenu 两套 Base UI 原语 API 同构，由 PaperCard 各实例化一次，
 * 通过 PlanMenuPrimitives 注入具体组件，本文件只写一遍内容。
 */
import {
  CalendarArrowUp,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  Check,
  ChevronRight,
  ListPlus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReadingPlan } from "@/lib/api";
import {
  MENU_CHECK,
  MENU_ITEM,
  MENU_ITEM_DANGER,
  MENU_LABEL,
  MENU_POPUP,
  MENU_POSITIONER,
  MENU_SEP,
  MENU_TEXT,
} from "@/lib/uiClasses";

/** Menu / ContextMenu 的同构子集（仅本子菜单用到的部分） */
export interface PlanMenuPrimitives {
  SubmenuRoot: React.ComponentType<{ children?: React.ReactNode }>;
  SubmenuTrigger: React.ComponentType<{
    className?: string;
    children?: React.ReactNode;
  }>;
  Portal: React.ComponentType<{ children?: React.ReactNode }>;
  Positioner: React.ComponentType<{
    className?: string;
    sideOffset?: number;
    children?: React.ReactNode;
  }>;
  Popup: React.ComponentType<{ className?: string; children?: React.ReactNode }>;
  Item: React.ComponentType<{
    onClick?: () => void;
    disabled?: boolean;
    className?: string;
    closeOnClick?: boolean;
    children?: React.ReactNode;
  }>;
}

/** 某天 23:59 的 epoch 秒 */
function endOfDay(d: Date): number {
  const x = new Date(d);
  x.setHours(23, 59, 59, 0);
  return Math.floor(x.getTime() / 1000);
}

/** 快捷日期选项（提醒事项式）：今天 / 明天 / 本周内（本周日 23:59，若今天周日则今天） */
export function quickDueOptions(): { key: string; label: string; ts: number }[] {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const sunday = new Date(today);
  sunday.setDate(today.getDate() + ((7 - today.getDay()) % 7));
  return [
    { key: "today", label: "今天", ts: endOfDay(today) },
    { key: "tomorrow", label: "明天", ts: endOfDay(tomorrow) },
    { key: "week", label: "本周内", ts: endOfDay(sunday) },
  ];
}

export type DueTone = "red" | "amber" | "muted";

/** 条目截止日期的展示徽章：已逾期红 / 今天或 ≤3 天（未读）橙 / 其余灰；已读一律灰 */
export function dueBadge(
  due: number | null,
  read: boolean,
): { text: string; tone: DueTone } | null {
  if (due == null) return null;
  const now = Date.now() / 1000;
  if (!read && due < now) return { text: "已逾期", tone: "red" };
  const todayEnd = endOfDay(new Date());
  if (due <= todayEnd) return { text: "今天", tone: read ? "muted" : "amber" };
  if (due <= todayEnd + 86400) return { text: "明天", tone: read ? "muted" : "amber" };
  const days = Math.ceil((due - now) / 86400);
  const near = !read && days <= 3;
  return { text: `还剩 ${days} 天`, tone: near ? "amber" : "muted" };
}

/** 指派计划的自动命名（计划没有用户可编辑的名称）：清单（N 篇 · M月D日建） */
export function planLabel(plan: ReadingPlan): string {
  const created = new Date(plan.created_at * 1000).toLocaleDateString("zh-CN", {
    month: "numeric",
    day: "numeric",
  });
  return `清单（${plan.items.length} 篇 · ${created}建）`;
}

const DUE_ICONS = {
  today: CalendarDays,
  tomorrow: CalendarArrowUp,
  week: CalendarRange,
} as const;

interface PlanSubmenuProps {
  P: PlanMenuPrimitives;
  /** 进行中的指派论文计划（用于选择目标） */
  activePlans: ReadingPlan[];
  /** 论文当前所在的计划（null = 未加入任何计划） */
  containingPlan: ReadingPlan | null;
  /** 当前生效的目标计划 id */
  targetPlanId: string | null;
  onSelectTarget: (planId: string) => void;
  /** 快捷日期 / 更新日期（due 为 null 表示无日期） */
  onQuickDate: (dueTs: number | null) => void;
  onCustomDate: () => void;
  /** 仅已加入时提供：从计划移除 */
  onRemove: (() => void) | null;
}

export function PlanSubmenu({
  P,
  activePlans,
  containingPlan,
  targetPlanId,
  onSelectTarget,
  onQuickDate,
  onCustomDate,
  onRemove,
}: PlanSubmenuProps) {
  const showPlanPicker = !containingPlan && activePlans.length > 1;
  return (
    <P.SubmenuRoot>
      <P.SubmenuTrigger className={cn(MENU_ITEM, "justify-between")}>
        <ListPlus className="icon" />
        <span className={MENU_TEXT}>{containingPlan ? "阅读计划" : "加入阅读计划"}</span>
        <ChevronRight className="icon" />
      </P.SubmenuTrigger>
      <P.Portal>
        <P.Positioner sideOffset={2} className={MENU_POSITIONER}>
          <P.Popup className={MENU_POPUP}>
            {showPlanPicker && (
              <>
                <div className={MENU_LABEL}>
                  加入目标
                </div>
                {activePlans.map((p) => (
                  <P.Item
                    key={p.id}
                    closeOnClick={false}
                    className={cn(MENU_ITEM, p.id === targetPlanId && "is-checked")}
                    onClick={() => onSelectTarget(p.id)}
                  >
                    <span className={MENU_CHECK}>
                      <Check className="icon" strokeWidth={2.4} />
                    </span>
                    <span className={MENU_TEXT}>{planLabel(p)}</span>
                  </P.Item>
                ))}
                <div className={MENU_SEP} />
              </>
            )}

            {quickDueOptions().map((opt) => {
              const Icon = DUE_ICONS[opt.key as keyof typeof DUE_ICONS];
              return (
                <P.Item
                  key={opt.key}
                  className={MENU_ITEM}
                  onClick={() => onQuickDate(opt.ts)}
                >
                  <Icon className="icon" />
                  <span className={MENU_TEXT}>{opt.label}</span>
                </P.Item>
              );
            })}
            <P.Item className={MENU_ITEM} onClick={onCustomDate}>
              <CalendarClock className="icon" />
              <span className={MENU_TEXT}>自定义日期…</span>
            </P.Item>

            {containingPlan && onRemove && (
              <>
                <div className={MENU_SEP} />
                <P.Item
                  className={MENU_ITEM_DANGER}
                  onClick={onRemove}
                >
                  <span className={MENU_TEXT}>从计划移除</span>
                </P.Item>
              </>
            )}
          </P.Popup>
        </P.Positioner>
      </P.Portal>
    </P.SubmenuRoot>
  );
}
