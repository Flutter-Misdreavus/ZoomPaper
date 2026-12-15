/**
 * 卡片网格容器（PaperGrid）：自适应列，间距与内边距由主题文件决定。
 */
import type { ReactNode } from "react";

export function PaperGrid({ children }: { children: ReactNode }) {
  return (
    <div className="paper-grid">
      {children}
    </div>
  );
}
