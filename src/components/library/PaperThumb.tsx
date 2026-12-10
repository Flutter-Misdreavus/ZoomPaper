import { FileText } from "lucide-react";

/**
 * 论文首页缩略图占位：只渲染 `.paper-thumb.is-missing`。
 * B 风格代理之后会用 pdf.js 渲染真实首页替换本组件。
 */
export function PaperThumb() {
  return (
    <span className="paper-thumb is-missing" aria-hidden="true">
      <FileText className="icon" />
    </span>
  );
}
