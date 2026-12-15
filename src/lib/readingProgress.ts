// 阅读进度：上次读到的页码 ÷ 总页数（均为 localStorage，由 PdfViewer 写入）。
// 论文库用它渲染进度条与状态环；任一值缺失或无效时为未知（null）。

const PAGE_KEY = "zoompaper:page:";
const PAGES_KEY = "zoompaper:pages:";

/** 返回 0–1 的阅读进度；从未打开过或总页数未知时返回 null */
export function getReadingProgress(paper: { id: string }): number | null {
  try {
    const pageRaw = localStorage.getItem(`${PAGE_KEY}${paper.id}`);
    const pagesRaw = localStorage.getItem(`${PAGES_KEY}${paper.id}`);
    if (pageRaw === null || pagesRaw === null) return null;
    const page = Number(pageRaw);
    const pages = Number(pagesRaw);
    if (!Number.isFinite(page) || !Number.isFinite(pages) || pages <= 0) return null;
    // PdfViewer 存的是 0 基页码（currentPage - 1），所以加一后再除
    return Math.min(1, Math.max(0, (page + 1) / pages));
  } catch {
    return null;
  }
}
