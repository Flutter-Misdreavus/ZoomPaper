import { RotateCcw, Trash2 } from "lucide-react";
import type { Paper } from "@/lib/api";
import { displayPaperTitle, formatTime } from "@/lib/utils";
import { IconTooltip } from "@/components/ui/icon-tooltip";
import { VenueBadge } from "./VenueBadge";

export function TrashList({ papers, onRestore, onDelete }: {
  papers: Paper[];
  onRestore: (paper: Paper) => void;
  onDelete: (paper: Paper) => void;
}) {
  return (
    <div className="trash-list">
      <div className="trash-head">
        <span>标题</span><span>删除时间</span><span />
      </div>
      {papers.map((paper) => (
        <div key={paper.id} className="trash-row">
          <div className="trash-title">
            <VenueBadge venue={paper.venue} sourceUrl={paper.source_url} iconUrl={paper.source_icon_url} compact />
            <span className="paper-title">{displayPaperTitle(paper.title)}</span>
          </div>
          <span className="trash-date">{paper.deleted_at ? formatTime(paper.deleted_at) : "—"}</span>
          <div className="trash-actions">
            <IconTooltip label="恢复论文"><button type="button" aria-label="恢复论文" onClick={() => onRestore(paper)} className="btn"><RotateCcw className="icon" /></button></IconTooltip>
            <IconTooltip label="永久删除"><button type="button" aria-label="永久删除" onClick={() => onDelete(paper)} className="btn is-danger"><Trash2 className="icon" /></button></IconTooltip>
          </div>
        </div>
      ))}
    </div>
  );
}
