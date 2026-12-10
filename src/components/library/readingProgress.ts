import type { Paper } from "@/lib/api";

/**
 * 阅读进度：上次页码 ÷ 总页数，均由 PdfViewer 写入 localStorage。
 * 返回 0–1；任一值未知时返回 null（调用方标记 `is-indeterminate`）。
 *
 * 注：F1 在 `src/lib/readingProgress.ts` 里有正式实现；合并地基时由主代理决定是否替换本文件。
 */
export function getReadingProgress(paper: Paper): number | null {
  try {
    // PdfViewer 存的是 0 基页码（currentPage - 1）
    const page = Number(localStorage.getItem(`zoompaper:page:${paper.id}`)) + 1;
    const pages = Number(localStorage.getItem(`zoompaper:pages:${paper.id}`));
    if (!Number.isFinite(page) || !Number.isFinite(pages) || pages <= 0) return null;
    return Math.min(1, Math.max(0, page / pages));
  } catch {
    return null;
  }
}
