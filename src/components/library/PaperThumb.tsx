import { useEffect, useRef, useState } from "react";
import { FileText } from "lucide-react";
import { convertFileSrc } from "@tauri-apps/api/core";

/**
 * 论文首页缩略图（B「温润」风格）：用 pdf.js 渲染真实 PDF 的第一页。
 *
 * - 懒加载：进入视口附近（IntersectionObserver）才开始取 PDF；
 * - 限制并发：同时最多渲染 MAX_CONCURRENT 份，其余排队；
 * - 内存缓存：按「PDF 路径 + 渲染宽度」缓存 object URL，LRU 淘汰；
 * - 回退：没有 PDF、读取或渲染失败时保持 `.paper-thumb.is-missing` 占位。
 *
 * 取 PDF 的方式与 PdfViewer 相同：fetch(convertFileSrc(path)) → arrayBuffer → getDocument。
 * pdf.js 及其 worker 在真正需要时才动态加载，论文库首屏不承担解析器的体积。
 */

/** 同时渲染的缩略图上限（每份都要完整读取并解析一次 PDF） */
const MAX_CONCURRENT = 2;
/** 缓存条目上限；超出后淘汰最久未用的，并释放对应的 object URL */
const MAX_CACHE_ENTRIES = 160;
/** 渲染宽度档位（物理像素）：按显示尺寸就近向上取，相同档位共用缓存 */
const WIDTH_BUCKETS = [64, 128, 256, 384, 512];

const cache = new Map<string, string>();
let active = 0;
const waiting: (() => void)[] = [];

function bucketFor(width: number): number {
  return WIDTH_BUCKETS.find((bucket) => bucket >= width) ?? Math.min(width, 1024);
}

/** 占一个渲染名额；名额满时排队 */
async function withSlot<T>(job: () => Promise<T>): Promise<T> {
  while (active >= MAX_CONCURRENT) await new Promise<void>((resolve) => waiting.push(resolve));
  active++;
  try {
    return await job();
  } finally {
    active--;
    waiting.shift()?.();
  }
}

function remember(key: string, url: string) {
  cache.set(key, url);
  while (cache.size > MAX_CACHE_ENTRIES) {
    const oldest = cache.keys().next().value as string;
    URL.revokeObjectURL(cache.get(oldest) as string);
    cache.delete(oldest);
  }
}

/** 读取 PDF 第一页并渲染成 PNG 的 object URL */
async function renderFirstPage(pdfPath: string, width: number, signal: AbortSignal): Promise<string> {
  const response = await fetch(convertFileSrc(pdfPath), { signal });
  if (!response.ok) throw new Error(`读取 PDF 失败（${response.status}）`);
  const data = await response.arrayBuffer();
  if (signal.aborted) throw new Error("已取消");
  // 不是 PDF 就不交给 pdf.js（它会把 HTML 之类的内容逐字节扫一遍并打印警告）：
  // 文件头按规范允许在 %PDF- 之前有最多 1024 字节的杂项
  const header = new TextDecoder("latin1").decode(new Uint8Array(data, 0, Math.min(data.byteLength, 1024)));
  if (!header.includes("%PDF-")) throw new Error("不是 PDF");
  const [pdfjs, worker] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const task = pdfjs.getDocument({ data });
  try {
    const doc = await task.promise;
    const page = await doc.getPage(1);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: width / base.width });
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("无法创建画布上下文");
    await page.render({ canvas, canvasContext: context, viewport }).promise;
    page.cleanup();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    // 画布只在编码时用到，随即释放后备缓冲
    canvas.width = 0;
    canvas.height = 0;
    if (!blob) throw new Error("缩略图编码失败");
    return URL.createObjectURL(blob);
  } finally {
    void task.destroy().catch(() => {});
  }
}

function loadThumb(pdfPath: string, width: number, signal: AbortSignal): Promise<string> {
  const bucket = bucketFor(width);
  const key = `${pdfPath}@${bucket}`;
  const hit = cache.get(key);
  if (hit) {
    // 刷新 LRU 顺序
    cache.delete(key);
    cache.set(key, hit);
    return Promise.resolve(hit);
  }
  return withSlot(async () => {
    if (signal.aborted) throw new Error("已取消");
    const url = await renderFirstPage(pdfPath, bucket, signal);
    remember(key, url);
    return url;
  });
}

interface PaperThumbProps {
  /** 论文（只用到 id 与 pdf_path）；不传时保持占位 */
  paper?: { id: string; pdf_path: string } | null;
}

export function PaperThumb({ paper }: PaperThumbProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const paperId = paper?.id ?? "";
  const pdfPath = paper?.pdf_path?.trim() ?? "";

  useEffect(() => {
    setSrc(null);
    const element = ref.current;
    // 非浏览器环境（单元测试的 jsdom）没有 IntersectionObserver：保持占位，不取 PDF
    if (!element || !pdfPath || typeof IntersectionObserver === "undefined") return;
    let cancelled = false;
    const controller = new AbortController();
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        // 用边框盒宽度：占位态带 1px 虚线边框，clientWidth 会少 2px
        const width = Math.ceil(element.getBoundingClientRect().width * Math.min(window.devicePixelRatio || 1, 2));
        if (width <= 0) return;
        loadThumb(pdfPath, width, controller.signal).then(
          (url) => { if (!cancelled) setSrc(url); },
          () => { /* 读取或渲染失败：保持占位 */ },
        );
      },
      { root: element.closest(".list-scroll"), rootMargin: "240px 0px" },
    );
    observer.observe(element);
    return () => {
      cancelled = true;
      controller.abort();
      observer.disconnect();
    };
  }, [paperId, pdfPath]);

  return (
    <span ref={ref} className={src ? "paper-thumb" : "paper-thumb is-missing"} aria-hidden="true">
      {src ? (
        <img className="paper-thumb-img" src={src} alt="" draggable={false} onError={() => setSrc(null)} />
      ) : (
        <FileText className="icon" />
      )}
    </span>
  );
}
