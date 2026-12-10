/**
 * 左侧导航栏（NavRail）：56px 图标导航，黑白灰体系。
 * 当前项用 is-active 标识；外观（竖线 / 底色）由主题文件决定。
 */
import {
  BookOpen,
  CalendarDays,
  MessageSquare,
  CircleHelp,
  Moon,
  Search,
  Settings as SettingsIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { IconTooltip } from "@/components/ui/icon-tooltip";

export type NavItem = "library" | "timeline" | "search" | "ask" | "help" | "settings";

const NAV_ITEMS: { name: NavItem; label: string; icon: typeof BookOpen }[] = [
  { name: "library", label: "论文库", icon: BookOpen },
  { name: "timeline", label: "时间线", icon: CalendarDays },
  { name: "search", label: "搜索", icon: Search },
  { name: "ask", label: "问答", icon: MessageSquare },
  { name: "help", label: "帮助", icon: CircleHelp },
  { name: "settings", label: "设置", icon: SettingsIcon },
];

interface Props {
  active: NavItem;
  onSelect: (name: NavItem) => void;
}

export function NavRail({ active, onSelect }: Props) {
  return (
    <nav className={cn("nav-rail", active === "ask" && "is-ask")} aria-label="主导航">
      {/* Logo：圆角矩形，首字母 */}
      <div className="logo" aria-hidden="true">
        Z
      </div>
      <div className="nav-items">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.name;
          return (
            <IconTooltip key={item.name} label={item.label} side="right"><button
              type="button"
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
              onClick={() => onSelect(item.name)}
              className={cn("nav-item", isActive && "is-active")}
            >
              <Icon className="icon" strokeWidth={1.8} />
            </button></IconTooltip>
          );
        })}
      </div>
      {/* 明暗切换占位：切换逻辑在 F1 的 uiTheme 里，接好之前保持隐藏 */}
      <button type="button" className="nav-item nav-theme" hidden aria-label="切换深色 / 浅色" title="切换深色 / 浅色">
        <Moon className="icon" />
      </button>
    </nav>
  );
}
