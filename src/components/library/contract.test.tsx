/**
 * DOM 契约测试（附录 A）：用固定 props 渲染论文库各组件，断言语义 class、状态类与内联变量存在。
 * 外观不在这里验证；这里只保证三份主题文件有稳定的挂点。
 */
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Folder, Paper } from "@/lib/api";
import { PaperTable, type PaperTableProps } from "./PaperTable";
import { PaperCard, type PaperCardProps } from "./PaperCard";
import { TopBar } from "./TopBar";
import { FolderSidebar } from "./FolderSidebar";
import { PaperInspector } from "./PaperInspector";
import { BulkBar } from "./BulkBar";
import { TrashList } from "./TrashList";
import { NavRail } from "@/components/NavRail";

afterEach(cleanup);

const paper: Paper = {
  id: "paper-1", title: "Test Paper", title_zh: null, authors: "A. Author", abstract: "Abstract text.",
  abstract_zh: null, pdf_path: "/p.pdf", md_path: "/p.md", blog_md_path: null,
  created_at: 1, last_read_at: 1_700_000_000, reading_status: "unread",
  parse_status: "ready", parse_engine: "local", starred: false, finished_at: null,
  source_url: null, github_url: null, venue: "ICLR", doi: "10.1000/xyz", year: 2026,
  deleted_at: null, source_icon_url: null, total_read_seconds: 0, folder_ids: ["folder-1"],
};

const folders: Folder[] = [
  { id: "folder-1", name: "Root", parent_id: null, color: "blue", tags: ["tag-a"], created_at: 1 },
  { id: "folder-2", name: "Child", parent_id: "folder-1", color: "green", tags: [], created_at: 2 },
];

const noop = () => {};

function tableProps(overrides: Partial<PaperTableProps> = {}): PaperTableProps {
  return {
    papers: [paper], folders, plans: [], selectedIds: new Set(), selectionMode: false,
    onLongPress: noop, focusedId: null, currentFolderId: null, parsingId: null, onFocus: noop,
    onToggle: noop, onSelectionDragStart: noop, onSelectionDragEnter: noop, onOpen: noop,
    onRename: noop, renamingId: null, onCommitRename: noop, onCancelRename: noop,
    onPickFolder: noop, onSetStatus: noop, onBulkSetStatus: noop, onBulkDelete: noop,
    onPlanQuickAdd: noop, onPlanRemove: noop, onPlanCustomDate: noop, onToggleStar: noop,
    onParse: noop, onDelete: noop, onRemoveFromCurrentFolder: noop,
    ...overrides,
  };
}

function cardProps(overrides: Partial<PaperCardProps> = {}): PaperCardProps {
  return {
    paper, folders, selected: false, selectedIds: new Set(), selectionMode: false, onLongPress: noop,
    isRenaming: false, parsing: false, progress: null, currentFolderId: null, onToggle: noop,
    onSelectionDragStart: noop, onSelectionDragEnter: noop, onOpen: noop, onStartRename: noop,
    onCommitRename: noop, onCancelRename: noop, onPickFolder: noop, onSetStatus: noop,
    onBulkSetStatus: noop, onBulkDelete: noop, plans: [], onPlanQuickAdd: noop, onPlanRemove: noop,
    onPlanCustomDate: noop, onToggleStar: noop, onJumpToFolder: noop, onParse: noop, onDelete: noop,
    onRemoveFromCurrentFolder: noop,
    ...overrides,
  };
}

beforeEach(() => {
  localStorage.clear();
  // 阅读进度：第 3 页 / 共 10 页
  localStorage.setItem("zoompaper:page:paper-1", "2");
  localStorage.setItem("zoompaper:pages:paper-1", "10");
});

describe("PaperTable", () => {
  it("carries the row contract and status classes", () => {
    const { container } = render(<PaperTable {...tableProps({ focusedId: "paper-1", papers: [{ ...paper, starred: true, pdf_path: "" }] })} />);
    const row = container.querySelector(".paper-row");
    expect(row).toBeTruthy();
    expect(row?.classList.contains("is-unread")).toBe(true);
    expect(row?.classList.contains("is-focused")).toBe(true);
    expect(container.querySelector(".paper-table .paper-head")).toBeTruthy();
    expect(container.querySelector(".col-title .paper-thumb.is-missing")).toBeTruthy();
    expect(container.querySelector(".title-stack .title-line .paper-title")?.textContent).toBe("Test Paper");
    expect(container.querySelector(".title-meta")?.textContent).toBe("A. Author · ICLR 2026");
    expect(container.querySelector(".chip.chip-warn")?.textContent).toBe("缺少 PDF");
    expect(container.querySelector(".star.is-on")).toBeTruthy();
    expect(container.querySelector(".venue-badge[data-status='unread'] .status-mark")).toBeTruthy();
    expect(container.querySelector(".paper-row .col-venue")?.textContent).toBe("ICLR");
    expect(container.querySelector(".paper-row .col-folder .folder-chip i")?.getAttribute("style")).toContain("--c");
    expect(container.querySelector(".paper-row .col-read")?.textContent).not.toBe("");
    expect(container.querySelector(".paper-row .col-more .icon-btn")).toBeTruthy();
  });

  it("exposes reading progress as --p and a progress bar", () => {
    const { container } = render(<PaperTable {...tableProps({ papers: [{ ...paper, reading_status: "reading" }] })} />);
    expect(container.querySelector(".paper-row.is-reading")).toBeTruthy();
    expect(container.querySelector(".status-ring")?.getAttribute("style")).toContain("--p: 0.3");
    const bar = container.querySelector(".progress i");
    expect(bar?.getAttribute("style")).toContain("width: 30%");
    expect(container.querySelector(".progress.is-indeterminate")).toBeNull();
  });

  it("marks unknown progress as indeterminate", () => {
    localStorage.clear();
    const { container } = render(<PaperTable {...tableProps({ papers: [{ ...paper, reading_status: "reading" }] })} />);
    expect(container.querySelector(".progress.is-indeterminate")).toBeTruthy();
    expect(container.querySelector(".status-ring")?.getAttribute("style")).toContain("--p: 0");
  });

  it("switches to the selection columns when selecting", () => {
    const { container } = render(<PaperTable {...tableProps({ selectionMode: true, selectedIds: new Set(["paper-1"]) })} />);
    expect(container.querySelector(".paper-table.is-selecting")).toBeTruthy();
    expect(container.querySelector(".paper-row.is-checked")).toBeTruthy();
    expect(container.querySelector(".paper-row.is-focused")).toBeNull();
    expect(container.querySelector(".col-check .checkbox")).toBeTruthy();
  });

  it("marks read papers", () => {
    const { container } = render(<PaperTable {...tableProps({ papers: [{ ...paper, reading_status: "read" }] })} />);
    expect(container.querySelector(".paper-row.is-read")).toBeTruthy();
  });
});

describe("PaperCard", () => {
  it("carries the card contract", () => {
    const { container } = render(<PaperCard {...cardProps({ paper: { ...paper, reading_status: "reading", starred: true } })} />);
    const card = container.querySelector(".paper-card");
    expect(card?.classList.contains("is-reading")).toBe(true);
    expect(container.querySelector(".card-thumb .paper-thumb.is-missing")).toBeTruthy();
    expect(container.querySelector(".card-main .card-head .card-title")?.textContent).toBe("Test Paper");
    expect(container.querySelector(".card-head .star.is-on")).toBeTruthy();
    expect(container.querySelector(".card-meta")?.textContent).toBe("A. Author");
    expect(container.querySelector(".card-venue")?.textContent).toBe("ICLR 2026");
    expect(container.querySelector(".card-foot .folder-chip")).toBeTruthy();
    expect(container.querySelector(".card-foot .card-time")).toBeTruthy();
  });

  it("marks selected cards", () => {
    const { container } = render(<PaperCard {...cardProps({ selected: true, selectionMode: true })} />);
    expect(container.querySelector(".paper-card.is-checked")).toBeTruthy();
    expect(container.querySelector(".card-head .checkbox")).toBeTruthy();
  });
});

describe("TopBar", () => {
  it("carries the toolbar contract", () => {
    const { container } = render(
      <TopBar
        title="论文库" count={3} sortBy="created" onSortChange={noop} query="abc" onQueryChange={noop}
        onImport={noop} importing={false} filter="unread" onFilterChange={noop} layout="grid"
        onLayoutChange={noop} selectionMode onToggleSelectionMode={noop}
      />,
    );
    expect(container.querySelector(".top-bar")).toBeTruthy();
    expect(container.querySelector(".top-title h1")?.textContent).toBe("论文库");
    expect(container.querySelector(".top-count")?.textContent).toBe("3 篇");
    expect(container.querySelector(".search.has-query .search-icon")).toBeTruthy();
    expect(container.querySelector(".search .search-kbd")?.textContent).toBe("/");
    expect(container.querySelector(".search .search-clear")).toBeTruthy();
    expect(container.querySelector(".top-controls .control.control-select.is-filtered")).toBeTruthy();
    expect(container.querySelectorAll(".top-controls .control.control-select")).toHaveLength(2);
    expect(container.querySelector(".seg button.is-active")?.getAttribute("aria-label")).toBe("卡片视图");
    expect(container.querySelector(".icon-btn.is-active")?.getAttribute("aria-label")).toBe("退出多选");
    expect(container.querySelector(".btn-import .btn-label")?.textContent).toBe("导入");
  });

  it("marks trash mode", () => {
    const { container } = render(
      <TopBar
        title="回收站" count={0} sortBy="created" onSortChange={noop} query="" onQueryChange={noop}
        onImport={noop} importing={false} filter="all" onFilterChange={noop} layout="list"
        onLayoutChange={noop} selectionMode={false} onToggleSelectionMode={noop}
        trashMode onEmptyTrash={noop}
      />,
    );
    expect(container.querySelector(".top-bar.is-trash .btn-danger")).toBeTruthy();
    expect(container.querySelector(".search.has-query")).toBeNull();
  });
});

describe("FolderSidebar", () => {
  it("carries the sidebar contract", () => {
    const { container } = render(
      <FolderSidebar
        folders={folders} papers={[paper]} view={{ type: "folder", folderId: "folder-1" }}
        onSelectView={noop} expanded={new Set(["folder-1"])} onToggleExpand={noop} renaming={null}
        onStartRename={noop} onCommitRename={noop} onCancelRename={noop} onCreateSubfolder={noop}
        onEditFolder={noop} onDeleteFolder={noop} onDropPapers={noop}
      />,
    );
    expect(container.querySelector(".folder-sidebar")).toBeTruthy();
    expect(container.querySelectorAll(".sidebar-section")).toHaveLength(2);
    expect(container.querySelector(".sidebar-label")?.textContent).toBe("文件夹");
    expect(container.querySelector(".side-item.is-active .side-name")?.textContent).toBe("Root");
    expect(container.querySelector(".side-item .side-icon")).toBeTruthy();
    expect(container.querySelector(".side-item .side-count")?.textContent).toBe("1");
    expect(container.querySelector(".side-tag")?.textContent).toBe("tag-a");
    expect(container.querySelector(".folder-node .folder-row.is-active")?.getAttribute("style")).toContain("--depth: 0");
    expect(container.querySelector(".folder-twisty.is-open")).toBeTruthy();
    expect(container.querySelector(".folder-icon")?.getAttribute("style")).toContain("--c");
    expect(container.querySelector(".folder-children .folder-row")?.getAttribute("style")).toContain("--depth: 1");
    expect(container.querySelector(".folder-children .folder-twisty.is-leaf")).toBeTruthy();
    expect(container.querySelector(".sidebar-add")).toBeTruthy();
  });
});

describe("PaperInspector", () => {
  it("carries the inspector contract", () => {
    const { container } = render(
      <PaperInspector
        paper={paper} folders={folders} onClose={noop} onOpen={noop} onToggleStar={noop}
        onPickFolder={noop} onParse={noop} onAttachPdf={noop} onTranslated={noop}
      />,
    );
    expect(container.querySelector(".paper-inspector")?.getAttribute("style")).toContain("--inspector-w");
    expect(container.querySelector(".inspector-resize")).toBeTruthy();
    expect(container.querySelector(".inspector-head .seg.seg-lang button.is-active")).toBeTruthy();
    expect(container.querySelector(".inspector-body .inspector-thumb .paper-thumb")).toBeTruthy();
    expect(container.querySelector(".inspector-title")?.textContent).toBe("Test Paper");
    expect(container.querySelector(".inspector-authors")?.textContent).toBe("A. Author");
    expect(container.querySelector(".inspector-actions .btn.btn-primary")).toBeTruthy();
    expect(container.querySelector(".meta-grid .status-pill[data-status='unread']")?.textContent).toBe("未读");
    expect(container.querySelector(".meta-grid")?.textContent).toContain("本机提取");
    expect(container.querySelector(".meta-grid .doi")?.textContent).toBe("10.1000/xyz");
    expect(container.querySelector(".inspector-section")?.textContent).toBe("摘要");
    expect(container.querySelector(".abstract")?.textContent).toBe("Abstract text.");
  });
});

describe("BulkBar", () => {
  it("carries the bulk bar contract", () => {
    const { container } = render(
      <BulkBar count={2} onOpen={noop} onMarkRead={noop} onSetStatus={noop} onPickFolder={noop} onExport={noop} onDelete={noop} onClose={noop} />,
    );
    expect(container.querySelector(".bulk-bar")).toBeTruthy();
    expect(container.querySelector(".bulk-count")?.textContent).toBe("2 篇");
    expect(container.querySelector(".bulk-sep")).toBeTruthy();
    expect(container.querySelector(".bulk-bar .icon-btn.is-danger")).toBeTruthy();
  });
});

describe("TrashList", () => {
  it("carries the trash contract", () => {
    const { container } = render(
      <TrashList papers={[{ ...paper, deleted_at: 1_700_000_000 }]} onRestore={noop} onDelete={noop} />,
    );
    expect(container.querySelector(".trash-list .trash-head")).toBeTruthy();
    expect(container.querySelector(".trash-row .trash-title .paper-title")?.textContent).toBe("Test Paper");
    expect(container.querySelector(".trash-row .trash-date")?.textContent).not.toBe("");
    expect(container.querySelector(".trash-actions .btn.is-danger")).toBeTruthy();
  });
});

describe("NavRail", () => {
  it("carries the nav rail contract", () => {
    const { container } = render(<NavRail active="library" onSelect={noop} />);
    expect(container.querySelector(".nav-rail .logo")?.textContent).toBe("Z");
    expect(container.querySelectorAll(".nav-items .nav-item")).toHaveLength(6);
    expect(container.querySelector(".nav-item.is-active")?.getAttribute("aria-label")).toBe("论文库");
    const themeToggle = container.querySelector(".nav-item.nav-theme");
    expect(themeToggle?.hasAttribute("hidden")).toBe(false);
    fireEvent.click(themeToggle!);
    expect(document.documentElement.dataset.mode).toBe("dark");
    expect(container.querySelector(".nav-item.nav-theme svg")).toBeTruthy();
  });
});

describe("menus", () => {
  it("converge on the shared menu classes", async () => {
    const { MENU_POPUP, CONTEXT_MENU_POPUP, MENU_ITEM, MENU_SEP } = await import("@/lib/uiClasses");
    expect(MENU_POPUP.split(" ")).toContain("menu");
    expect(MENU_POPUP.split(" ")).toContain("dropdown-menu");
    expect(CONTEXT_MENU_POPUP.split(" ")).toContain("context-menu");
    expect(MENU_ITEM).toBe("menu-item");
    expect(MENU_SEP).toBe("menu-sep");
  });
});
