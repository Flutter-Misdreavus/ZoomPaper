import { usePreferences, paperTitle } from "@/lib/preferences";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BookOpen, FileUp, FolderInput, GripVertical, Sparkles, Star, X } from "lucide-react";
import { enqueueMetadataTranslations, type Folder, type Paper } from "@/lib/api";
import { cn, displayPaperTitle, formatDuration, formatTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { IconTooltip } from "@/components/ui/icon-tooltip";
import { PaperThumb } from "./PaperThumb";

const WIDTH_KEY = "zoompaper.paperInspectorWidth";
const LANGUAGE_KEY = "zoompaper.paperInspectorLanguage";

const STATUS_LABELS: Record<string, string> = { unread: "未读", reading: "在读", read: "已读" };
const PARSE_LABELS: Record<string, string> = { ready: "已解析", parsing: "解析中", failed: "解析失败", unparsed: "未解析" };

interface Props {
  paper: Paper;
  folders: Folder[];
  onClose: () => void;
  onOpen: () => void;
  onToggleStar: () => void;
  onPickFolder: () => void;
  onParse: () => void;
  onAttachPdf: () => void;
  onTranslated: (paper: Paper) => void;
}

function clampWidth(value: number) {
  const maximum = Math.max(300, Math.min(560, window.innerWidth - 560));
  return Math.min(maximum, Math.max(260, value));
}

export function PaperInspector({ paper, folders, onClose, onOpen, onToggleStar, onPickFolder, onParse, onAttachPdf }: Props) {
  const [width, setWidth] = useState(() => clampWidth(Number(localStorage.getItem(WIDTH_KEY)) || 320));
  const resizeRef = useRef<{ x: number; width: number } | null>(null);
  const prefs=usePreferences();
  useEffect(()=>setLanguage((prefs.detailLanguage==="inherit"?prefs.titleLanguage:prefs.detailLanguage)==="original"?"original":"zh"),[prefs.detailLanguage,prefs.titleLanguage]);
  const [language, setLanguage] = useState<"original" | "zh">(() => (prefs.detailLanguage === "inherit" ? prefs.titleLanguage : prefs.detailLanguage) === "original" ? "original" : "zh");
  const [previewPaper, setPreviewPaper] = useState(paper);
  const [confirmTranslation,setConfirmTranslation]=useState(false);
  const [translating, setTranslating] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);

  useEffect(() => setPreviewPaper(paper), [paper]);

  useEffect(() => {
    const move = (event: PointerEvent) => {
      const resize = resizeRef.current;
      if (!resize) return;
      setWidth(clampWidth(resize.width + resize.x - event.clientX));
    };
    const stop = () => {
      if (!resizeRef.current) return;
      resizeRef.current = null;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(WIDTH_KEY, String(Math.round(width)));
  }, [width]);


  const names = previewPaper.folder_ids.map((id) => folders.find((folder) => folder.id === id)?.name).filter(Boolean);
  const hasPdf = Boolean(previewPaper.pdf_path?.trim());
  const shownTitle = language === "original" ? previewPaper.title : paperTitle(previewPaper,"detail",prefs);
  const shownAbstract = language === "original" || prefs.abstractLanguage === "original" ? previewPaper.abstract : prefs.abstractLanguage === "both" && previewPaper.abstract_zh ? `${previewPaper.abstract_zh}\n\n${previewPaper.abstract ?? ""}` : previewPaper.abstract_zh || previewPaper.abstract;
  const status = STATUS_LABELS[previewPaper.reading_status] ? previewPaper.reading_status : "unread";

  return (
    <aside className="paper-inspector" style={{ "--inspector-w": `${width}px` } as CSSProperties} aria-label="论文预览">
      <button
        type="button"
        aria-label="调整论文预览宽度"
        title="拖动调整宽度"
        onPointerDown={(event) => {
          if (event.button !== 0 || !event.isPrimary) return;
          event.preventDefault();
          resizeRef.current = { x: event.clientX, width };
          document.body.style.cursor = "col-resize";
          document.body.style.userSelect = "none";
        }}
        className="inspector-resize"
      >
        <span className="inspector-resize-grip">
          <GripVertical className="icon" />
        </span>
      </button>

      <div className="inspector-head">
        <div className="seg seg-lang" role="group" aria-label="标题与摘要语言">
          <button type="button" aria-pressed={language === "original"} onClick={() => { setLanguage("original"); localStorage.setItem(LANGUAGE_KEY, "original"); }} className={cn(language === "original" && "is-active")}>原文</button>
          <button type="button" aria-pressed={language === "zh"} onClick={() => { setLanguage("zh"); if(!paper.title_zh?.trim()||(!!paper.abstract?.trim()&&!paper.abstract_zh?.trim()))setConfirmTranslation(true); localStorage.setItem(LANGUAGE_KEY, "zh"); }} title={translationError ?? undefined} className={cn(language === "zh" && "is-active")}>中文</button>
        </div>
        <IconTooltip label="关闭详情" side="bottom"><button type="button" aria-label="关闭详情" onClick={onClose} className="icon-btn"><X className="icon" /></button></IconTooltip>
      </div>
      <div className="inspector-body">
        <div className="inspector-thumb">
          <PaperThumb paper={previewPaper} />
        </div>
        <h2 className="inspector-title">{displayPaperTitle(shownTitle)}</h2>
        {previewPaper.authors && <p className="inspector-authors">{previewPaper.authors}</p>}

        <div className="inspector-actions">
          <IconTooltip label={hasPdf ? "打开论文" : "缺少 PDF，请先补挂"}><button type="button" onClick={onOpen} disabled={!hasPdf} aria-label="打开论文" className="btn btn-primary"><BookOpen className="icon" /></button></IconTooltip>
          <IconTooltip label={previewPaper.starred ? "取消星标" : "添加星标"}><button type="button" onClick={onToggleStar} aria-label={previewPaper.starred ? "取消星标" : "添加星标"} aria-pressed={previewPaper.starred} className={cn("btn", previewPaper.starred && "is-on")}><Star className="icon" /></button></IconTooltip>
          <IconTooltip label="加入文件夹"><button type="button" onClick={onPickFolder} aria-label="加入文件夹" className="btn"><FolderInput className="icon" /></button></IconTooltip>
          <IconTooltip label={hasPdf ? "补挂/替换 PDF" : "补挂 PDF"}><button type="button" onClick={onAttachPdf} aria-label="补挂 PDF" className="btn"><FileUp className="icon" /></button></IconTooltip>
          <IconTooltip label="解析论文"><button type="button" onClick={onParse} disabled={!hasPdf} aria-label="解析论文" className="btn"><Sparkles className="icon" /></button></IconTooltip>
        </div>

        <dl className="meta-grid">
          <dt>状态</dt><dd><span className="status-pill" data-status={status}><i />{STATUS_LABELS[status]}</span></dd>
          {previewPaper.venue && <><dt>期刊</dt><dd>{previewPaper.venue}{previewPaper.year ? ` ${previewPaper.year}` : ""}</dd></>}
          <dt>解析</dt><dd>{PARSE_LABELS[previewPaper.parse_status] ?? "未解析"}{previewPaper.parse_status === "ready" && previewPaper.parse_engine === "local" ? "（本机提取）" : previewPaper.parse_status === "ready" && previewPaper.parse_engine === "mineru" ? "（MinerU）" : ""}{hasPdf && previewPaper.parse_status === "failed" && <button type="button" className="link" onClick={onParse}>重新解析</button>}</dd>
          <dt>阅读时长</dt><dd>{formatDuration(previewPaper.total_read_seconds)}</dd>
          <dt>最后阅读</dt><dd>{previewPaper.last_read_at ? formatTime(previewPaper.last_read_at) : "—"}</dd>
          <dt>文件夹</dt><dd>{names.join("、") || "未分类"}</dd>
          {previewPaper.doi && <><dt>DOI</dt><dd><span className="doi">{previewPaper.doi}</span></dd></>}
          {previewPaper.year && <><dt>年份</dt><dd>{previewPaper.year}</dd></>}
        </dl>

        {shownAbstract && <div><h3 className="inspector-section">摘要</h3><p className="abstract">{shownAbstract}</p></div>}
      </div>
    <Dialog open={confirmTranslation} onOpenChange={setConfirmTranslation}><DialogContent><DialogHeader><DialogTitle>补全中文标题与摘要？</DialogTitle></DialogHeader><p className="py-3 text-sm">仅翻译这篇论文缺少的标题与摘要。</p><DialogFooter><Button variant="outline" onClick={()=>setConfirmTranslation(false)}>保留英文</Button><Button disabled={translating} onClick={async()=>{setTranslating(true);try{await enqueueMetadataTranslations([paper.id]);setConfirmTranslation(false);setTranslationError(null);}catch(e){setTranslationError(String(e));}finally{setTranslating(false);}}}>全部翻译</Button></DialogFooter>{translationError&&<p role="alert" className="text-sm text-red-600">{translationError}</p>}</DialogContent></Dialog>
    </aside>
  );
}
