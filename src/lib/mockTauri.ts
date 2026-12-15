// 浏览器里的示例数据层：仅在开发模式且不在 Tauri 运行时内安装。
// 让论文库能在普通浏览器里用 design-demos/shared/data.js 的示例数据渲染，供界面改版期间做视觉验证。
// 生产构建里由 import.meta.env.DEV 排除，不应出现在打包产物中。

import type { Folder, Paper, Settings } from "./api";

interface DemoFolder {
  id: string;
  name: string;
  color: string;
  parent: string | null;
  tags: string[];
}

interface DemoPaper {
  id: string;
  title: string;
  title_zh: string;
  authors: string;
  venue: string;
  year: number;
  doi: string;
  status: string;
  starred: boolean;
  parse: string;
  hasPdf: boolean;
  folders: string[];
  /** 距今天数；null = Demo 未给出 */
  created: number | null;
  lastRead: number | null;
  readMin: number;
  progress: number;
  /** 距今天数；仅回收站论文有 */
  deleted?: number;
  abstract: string;
  abstract_zh: string;
}

const FOLDERS: DemoFolder[] = [
  { id: "f1", name: "待精读", color: "#f76b15", parent: null, tags: ["本周"] },
  { id: "f2", name: "LLM Agent", color: "#3e8ef7", parent: null, tags: [] },
  { id: "f2a", name: "工具调用", color: "#3e8ef7", parent: "f2", tags: [] },
  { id: "f3", name: "RAG 与检索", color: "#12a594", parent: null, tags: ["核心"] },
  { id: "f4", name: "多模态", color: "#8e4ec6", parent: null, tags: [] },
  { id: "f4a", name: "视频理解", color: "#8e4ec6", parent: "f4", tags: [] },
  { id: "f5", name: "12 月阅读计划", color: "#e5484d", parent: null, tags: [] },
  { id: "f6", name: "方法论", color: "#ad7f58", parent: null, tags: [] },
];

const PAPERS: DemoPaper[] = [
  { id: "p01", title: "Tool-Weaving: Composing Tool Calls as Typed Dataflow for Long-Horizon Agents", title_zh: "工具编织：将工具调用组合为类型化数据流的长程智能体", authors: "L. Marchetti, Y. Okafor, S. Ren", venue: "NeurIPS", year: 2024, doi: "10.0000/sample.0001", status: "reading", starred: true, parse: "ready", hasPdf: true, folders: ["f2","f2a"], created: 2, lastRead: 0.1, readMin: 65, progress: 0.42, abstract: "We model an agent's tool calls as a typed dataflow graph, so that long-horizon plans can be checked for type errors before any tool is executed.", abstract_zh: "把智能体的工具调用建模为类型化数据流图，使长程计划在执行任何工具之前就能完成类型检查。" },
  { id: "p02", title: "Sparse Evidence, Dense Answers: Iterative Reranking for Multi-Hop Retrieval", title_zh: "证据稀疏，答案稠密：面向多跳检索的迭代重排", authors: "H. Vasquez, M. Lindqvist", venue: "ACL", year: 2024, doi: "10.0000/sample.0002", status: "unread", starred: false, parse: "ready", hasPdf: true, folders: ["f3"], created: 1, lastRead: null, readMin: 0, progress: 0, abstract: "Multi-hop questions often retrieve a handful of relevant passages per hop. An iterative reranker that reuses earlier evidence raises recall without extra indexing cost.", abstract_zh: "多跳问题在每一跳往往只能检索到少量相关段落。复用前序证据的迭代重排器在不增加索引成本的前提下提高了召回率。" },
  { id: "p03", title: "Grounding Vision-Language Models with Pixel-Level Memory", title_zh: "用像素级记忆为视觉语言模型提供定位", authors: "J. Park, A. Belkacem, T. Wu", venue: "CVPR", year: 2024, doi: "10.0000/sample.0003", status: "reading", starred: false, parse: "ready", hasPdf: true, folders: ["f4"], created: 5, lastRead: 1, readMin: 38, progress: 0.65, abstract: "A per-pixel memory bank lets a vision-language model refer back to exact regions across turns, reducing spatial drift in long visual dialogues.", abstract_zh: "逐像素记忆库让视觉语言模型能在多轮对话中回指精确区域，减少长视觉对话中的空间漂移。" },
  { id: "p04", title: "When Retrieval Hurts: Diagnosing Hallucination in Retrieval-Augmented Generation", title_zh: "检索何时有害：诊断检索增强生成中的幻觉", authors: "R. Almeida, K. Sato", venue: "ICLR", year: 2024, doi: "10.0000/sample.0004", status: "read", starred: true, parse: "ready", hasPdf: true, folders: ["f3"], created: 9, lastRead: 3, readMin: 120, progress: 1, abstract: "We isolate the cases where adding retrieved passages makes answers worse, and show that most of them trace back to conflicting evidence rather than noisy text.", abstract_zh: "我们分离出加入检索段落反而使答案变差的情形，发现其中多数源于证据冲突而非文本噪声。" },
  { id: "p05", title: "Speculative Decoding with Draft Models of Varying Depth", title_zh: "可变深度草稿模型的投机解码", authors: "D. Novak, P. Iyer", venue: "ICML", year: 2024, doi: "10.0000/sample.0005", status: "unread", starred: false, parse: "ready", hasPdf: true, folders: ["f2"], created: 3, lastRead: null, readMin: 0, progress: 0, abstract: "Draft models of different depths are scheduled per token, so easy tokens are drafted cheaply and hard tokens get a deeper lookahead.", abstract_zh: "按 token 调度不同深度的草稿模型：容易的 token 用低成本起草，困难的 token 获得更深的前瞻。" },
  { id: "p06", title: "A Survey of Evaluation Benchmarks for LLM-Based Agents", title_zh: "大模型智能体评测基准综述", authors: "W. Zhang, E. Fontaine", venue: "ACM Computing Surveys", year: 2025, doi: "10.0000/sample.0006", status: "unread", starred: true, parse: "ready", hasPdf: true, folders: ["f2"], created: 0, lastRead: null, readMin: 0, progress: 0, abstract: "We catalogue 42 agent benchmarks, compare what each one actually measures, and point out the tasks that no current benchmark covers.", abstract_zh: "我们整理了 42 个智能体基准，比较它们各自真正测量的内容，并指出当前基准尚未覆盖的任务。" },
  { id: "p07", title: "Temporal Grounding of Long Videos via Hierarchical Scene Graphs", title_zh: "基于层次场景图的长视频时序定位", authors: "N. Haddad, C. Moreau", venue: "ICCV", year: 2023, doi: "10.0000/sample.0007", status: "reading", starred: false, parse: "ready", hasPdf: true, folders: ["f4","f4a"], created: 12, lastRead: 2, readMin: 52, progress: 0.3, abstract: "Scene graphs built at several time scales give long videos a coarse-to-fine index, making moment retrieval a graph traversal rather than a frame scan.", abstract_zh: "在多个时间尺度上构建的场景图为长视频提供了由粗到细的索引，使片段检索变成图遍历而非逐帧扫描。" },
  { id: "p08", title: "Privacy Budget Accounting for Federated Fine-Tuning of Language Models", title_zh: "语言模型联邦微调的隐私预算核算", authors: "S. Bianchi, L. Chen", venue: "USENIX Security", year: 2024, doi: "10.0000/sample.0008", status: "read", starred: false, parse: "ready", hasPdf: true, folders: ["f1","f5"], created: 15, lastRead: 6, readMin: 95, progress: 1, abstract: "A tighter accountant for federated fine-tuning shows that the per-round budget can be reduced by half at the same utility on three public tasks.", abstract_zh: "针对联邦微调更紧的隐私核算表明，在三个公开任务上相同效用下每轮预算可减半。" },
  { id: "p09", title: "Table Meets Text: Hybrid Indexing for Structured Document Retrieval", title_zh: "表格遇见文本：面向结构化文档检索的混合索引", authors: "M. Osei, J. Rivera", venue: "SIGIR", year: 2024, doi: "10.0000/sample.0009", status: "reading", starred: false, parse: "ready", hasPdf: true, folders: ["f3"], created: 4, lastRead: 0.4, readMin: 24, progress: 0.18, abstract: "Tables are indexed both as serialized text and as cell graphs; the two views are merged at query time according to how the question is phrased.", abstract_zh: "表格同时以序列化文本和单元格图两种形式建索引，查询时根据问题表述合并两种视图。" },
  { id: "p10", title: "Learning to Ask: Clarification Questions in Ambiguous User Intent", title_zh: "学会提问：模糊用户意图下的澄清问题", authors: "A. Ivanova, B. Mensah", venue: "EMNLP", year: 2023, doi: "10.0000/sample.0010", status: "read", starred: false, parse: "ready", hasPdf: true, folders: ["f2a"], created: 20, lastRead: 8, readMin: 70, progress: 1, abstract: "Asking one well-chosen clarification question resolves more ambiguity than retrieving more context, at a fraction of the latency.", abstract_zh: "提出一个恰当的澄清问题，比检索更多上下文更能消除歧义，且延迟低得多。" },
  { id: "p11", title: "Quantifying Reading Difficulty of Scientific Papers with Layout-Aware Models", title_zh: "", authors: "Y. Tanaka, R. Gupta", venue: "CHI", year: 2024, doi: "10.0000/sample.0011", status: "unread", starred: false, parse: "ready", hasPdf: false, folders: [], created: 6, lastRead: null, readMin: 0, progress: 0, abstract: "Page layout carries signals of difficulty that plain text misses. A layout-aware model predicts reader-reported difficulty better than readability formulas.", abstract_zh: "" },
  { id: "p12", title: "Memory-Augmented Agents for Cross-Session Personalization", title_zh: "跨会话个性化的记忆增强智能体", authors: "F. Duarte, K. Nilsson", venue: "AAAI", year: 2024, doi: "10.0000/sample.0012", status: "reading", starred: true, parse: "ready", hasPdf: true, folders: ["f2"], created: 7, lastRead: 1, readMin: 47, progress: 0.55, abstract: "A small episodic memory written between sessions lets an agent carry user preferences forward without retraining or long context windows.", abstract_zh: "会话之间写入的小型情景记忆，让智能体无需重新训练或长上下文即可延续用户偏好。" },
  { id: "p13", title: "Efficient Vector Search on Consumer Hardware with Quantized Residuals", title_zh: "基于量化残差的消费级硬件高效向量检索", authors: "T. Brandt, Z. Li", venue: "VLDB", year: 2024, doi: "10.0000/sample.0013", status: "read", starred: false, parse: "ready", hasPdf: true, folders: ["f3"], created: 11, lastRead: 5, readMin: 88, progress: 1, abstract: "Quantized residuals keep most of the accuracy of full-precision search while fitting a million vectors into a laptop's memory.", abstract_zh: "量化残差保留了全精度检索的大部分准确率，同时让百万级向量能放进笔记本内存。" },
  { id: "p14", title: "Chain-of-Verification for Mathematical Reasoning in Small Models", title_zh: "小模型数学推理的验证链", authors: "G. Petrov, H. Kim", venue: "ICLR", year: 2025, doi: "10.0000/sample.0014", status: "unread", starred: false, parse: "ready", hasPdf: true, folders: ["f1","f5"], created: 1, lastRead: null, readMin: 0, progress: 0, abstract: "Small models that verify each step of their own derivation catch most arithmetic slips, closing part of the gap with much larger models.", abstract_zh: "逐步验证自身推导的小模型能发现多数算术失误，缩小与更大模型之间的部分差距。" },
  { id: "p15", title: "Open-World Segmentation with Promptable Concept Bottlenecks", title_zh: "基于可提示概念瓶颈的开放世界分割", authors: "X. Zhao, O. Adeyemi", venue: "ECCV", year: 2024, doi: "10.0000/sample.0015", status: "unread", starred: false, parse: "ready", hasPdf: false, folders: ["f4"], created: 8, lastRead: null, readMin: 0, progress: 0, abstract: "Concept bottlenecks make segmentation decisions inspectable: each mask is explained by a short list of named visual concepts.", abstract_zh: "概念瓶颈让分割决策可检查：每个掩码都由一小组具名视觉概念解释。" },
  { id: "p16", title: "How Much Context Do Transformers Need? A Length-Controlled Study", title_zh: "", authors: "V. Sorensen, I. Malik", venue: "NeurIPS", year: 2023, doi: "10.0000/sample.0016", status: "read", starred: false, parse: "ready", hasPdf: true, folders: [], created: 25, lastRead: 14, readMin: 110, progress: 1, abstract: "Holding task and data fixed while varying context length, we find that most tasks saturate far earlier than the advertised window size.", abstract_zh: "" },
  { id: "p17", title: "Benchmarking PDF Parsers for Scientific Literature", title_zh: "科学文献 PDF 解析器基准评测", authors: "Q. Fang, L. Meyer", venue: "JCDL", year: 2024, doi: "10.0000/sample.0017", status: "reading", starred: false, parse: "parsing", hasPdf: true, folders: [], created: 0, lastRead: 0.3, readMin: 12, progress: 0.1, abstract: "We evaluate seven PDF parsers on 1,200 papers, scoring equations, tables, references and reading order separately.", abstract_zh: "我们在 1,200 篇论文上评测了七个 PDF 解析器，分别对公式、表格、参考文献和阅读顺序打分。" },
  { id: "p18", title: "Curriculum Reinforcement Learning for Multi-Step Tool Use", title_zh: "面向多步工具使用的课程强化学习", authors: "P. Krishnan, D. Abbott", venue: "ICML", year: 2023, doi: "10.0000/sample.0018", status: "read", starred: false, parse: "ready", hasPdf: true, folders: ["f2a"], created: 30, lastRead: 21, readMin: 76, progress: 1, abstract: "Ordering training tasks from two-step to eight-step tool chains shortens training and improves transfer to unseen tools.", abstract_zh: "把训练任务从两步工具链排到八步工具链，既缩短训练时间，也改善了对未见工具的迁移。" },
  { id: "p19", title: "Contrastive Alignment of Speech and Text in Multilingual Encoders", title_zh: "", authors: "E. Navarro, S. Bae", venue: "Interspeech", year: 2024, doi: "10.0000/sample.0019", status: "unread", starred: false, parse: "ready", hasPdf: true, folders: ["f4"], created: 10, lastRead: null, readMin: 0, progress: 0, abstract: "Aligning speech and text in a shared space works best when low-resource languages are allowed a looser alignment margin.", abstract_zh: "" },
  { id: "p20", title: "Citation Intent Classification with Graph-Structured Metadata", title_zh: "基于图结构元数据的引用意图分类", authors: "J. Hoffmann, Y. Deng", venue: "KDD", year: 2024, doi: "10.0000/sample.0020", status: "reading", starred: false, parse: "failed", hasPdf: true, folders: [], created: 13, lastRead: 4, readMin: 19, progress: 0.2, abstract: "Citation intent is predicted from the citation graph together with section and venue metadata, rather than from the citing sentence alone.", abstract_zh: "引用意图由引文图与章节、发表信息共同预测，而不只依赖引用句本身。" },
  { id: "p21", title: "Adaptive Compute Allocation in Mixture-of-Experts Serving", title_zh: "混合专家服务中的自适应算力分配", authors: "R. Okafor, M. Vogel", venue: "MLSys", year: 2024, doi: "10.0000/sample.0021", status: "unread", starred: true, parse: "ready", hasPdf: true, folders: ["f2","f1"], created: 2, lastRead: null, readMin: 0, progress: 0, abstract: "Routing budget is allocated per request based on measured difficulty, which keeps tail latency flat under mixed workloads.", abstract_zh: "按实测难度为每个请求分配路由预算，使混合负载下的尾延迟保持平稳。" },
  { id: "p22", title: "Reading the Figures: Chart Question Answering in Scientific Papers", title_zh: "读懂图表：科学论文中的图表问答", authors: "L. Jensen, A. Roy", venue: "ACL", year: 2023, doi: "10.0000/sample.0022", status: "read", starred: false, parse: "ready", hasPdf: true, folders: ["f4","f5"], created: 18, lastRead: 9, readMin: 64, progress: 1, abstract: "Figures are a second source of answers in scientific papers. A benchmark of 3,000 figure questions shows where current models still fail.", abstract_zh: "图表是科学论文中的第二答案来源。一个包含 3,000 道图表问题的基准显示了当前模型仍在哪些地方失败。" },
  { id: "p23", title: "A Reproducibility Checklist for Machine Learning Experiments", title_zh: "机器学习实验可复现性清单", authors: "C. Sterling, H. Zhao", venue: "Nature Machine Intelligence", year: 2024, doi: "10.0000/sample.0023", status: "unread", starred: false, parse: "ready", hasPdf: false, folders: [], created: 16, lastRead: null, readMin: 0, progress: 0, abstract: "A 20-item checklist applied to 300 published experiments shows which reported details actually predict successful reproduction.", abstract_zh: "对 300 项已发表实验应用 20 条清单后发现，哪些报告细节真正预示着复现成功。" },
  { id: "p24", title: "Distilling Retrieval Rerankers into Bi-Encoders", title_zh: "将检索重排器蒸馏为双塔编码器", authors: "N. Petrov, K. Aoki", venue: "SIGIR", year: 2023, doi: "10.0000/sample.0024", status: "reading", starred: false, parse: "ready", hasPdf: true, folders: ["f3"], created: 22, lastRead: 2, readMin: 33, progress: 0.48, abstract: "Reranker knowledge is transferred to a bi-encoder with a margin-aware objective, recovering most of the reranker's quality at a fraction of the cost.", abstract_zh: "用间隔感知目标把重排器的知识迁移到双塔编码器，以很低成本恢复重排器的大部分质量。" },
  { id: "t01", title: "Attention Approximation with Linear Complexities", title_zh: "线性复杂度的注意力近似", authors: "M. Klein, S. Rao", venue: "ICLR", year: 2022, doi: "10.0000/sample.0101", status: "read", starred: false, parse: "ready", hasPdf: true, folders: [], created: null, lastRead: null, readMin: 40, progress: 1, deleted: 3, abstract: "", abstract_zh: "" },
  { id: "t02", title: "Prompt Templates for Sentiment Analysis: A Meta-Analysis", title_zh: "情感分析提示模板的元分析", authors: "J. Doyle, Y. Sun", venue: "EMNLP", year: 2022, doi: "10.0000/sample.0102", status: "unread", starred: false, parse: "ready", hasPdf: true, folders: [], created: null, lastRead: null, readMin: 0, progress: 0, deleted: 7, abstract: "", abstract_zh: "" },
  { id: "t03", title: "Image Captioning with Region Proposals", title_zh: "基于区域候选的图像描述", authors: "A. Costa, L. Feng", venue: "CVPR", year: 2021, doi: "10.0000/sample.0103", status: "reading", starred: false, parse: "ready", hasPdf: true, folders: [], created: null, lastRead: null, readMin: 15, progress: 0.3, deleted: 14, abstract: "", abstract_zh: "" },
];

const DAY = 86400;
const now = Math.floor(Date.now() / 1000);
const daysAgo = (days: number) => now - Math.round(days * DAY);

/** Demo 的色值 → 色板 key（src/lib/folderColors.ts） */
const FOLDER_COLOR_KEYS: Record<string, string> = {
  "#f76b15": "orange",
  "#3e8ef7": "blue",
  "#12a594": "teal",
  "#8e4ec6": "purple",
  "#e5484d": "red",
  "#ad7f58": "brown",
};

// 纯数据派生；/*#__PURE__*/ 让打包器在生产构建里整段摇掉（见文件末尾的 DEV 守卫）
const folders: Folder[] = /*#__PURE__*/ FOLDERS.map((f) => ({
  id: f.id,
  name: f.name,
  parent_id: f.parent,
  color: FOLDER_COLOR_KEYS[f.color] ?? "gray",
  tags: f.tags,
  created_at: now,
}));

const papers: Paper[] = /*#__PURE__*/ PAPERS.map((p) => {
  const lastRead = p.lastRead === null ? null : daysAgo(p.lastRead);
  const deleted = p.deleted === undefined ? null : daysAgo(p.deleted);
  return {
    id: p.id,
    title: p.title,
    title_zh: p.title_zh || null,
    authors: p.authors,
    abstract: p.abstract || null,
    abstract_zh: p.abstract_zh || null,
    pdf_path: p.hasPdf ? `/mock/papers/${p.id}/paper.pdf` : "",
    md_path: `/mock/papers/${p.id}/paper.md`,
    blog_md_path: null,
    created_at: p.created === null ? (deleted ?? now) : daysAgo(p.created),
    last_read_at: lastRead,
    reading_status: p.status,
    parse_status: p.parse,
    starred: p.starred,
    finished_at: p.status === "read" ? lastRead : null,
    source_url: null,
    github_url: null,
    venue: p.venue,
    doi: p.doi,
    year: p.year,
    deleted_at: deleted,
    source_icon_url: null,
    total_read_seconds: p.readMin * 60,
    folder_ids: p.folders,
    parse_engine: null,
  };
});

const DEMO_TOTAL_PAGES = 24;

/** Demo 的 progress 字段映射到 PdfViewer 写入的 localStorage 键；已有值不覆盖 */
function seedReadingProgress() {
  try {
    for (const p of PAPERS) {
      if (p.progress <= 0) continue;
      const pagesKey = `zoompaper:pages:${p.id}`;
      const pageKey = `zoompaper:page:${p.id}`;
      if (localStorage.getItem(pagesKey) === null) localStorage.setItem(pagesKey, String(DEMO_TOTAL_PAGES));
      if (localStorage.getItem(pageKey) === null) localStorage.setItem(pageKey, String(Math.round(p.progress * DEMO_TOTAL_PAGES)));
    }
  } catch {
    // localStorage 不可用时跳过
  }
}

const settings: Settings = {
  pricing: [],
  workflow: { parseEngine: "local", autoParse: true, parseConcurrency: 2, autoDoi: true, autoMetadataTranslation: true, autoFullTranslation: false },
  providers: [],
  active_provider_id: "",
  mineru_api_key: "",
  paper_library_path: "/mock/papers",
  embedding_model: "",
  web_search_provider: "auto",
  web_search_model: null,
  web_search_count: 8,
};

/** 论文库、应用外壳与设置页加载时会调用的命令；其余命令返回 null */
const commands: Record<string, (args: Record<string, unknown>) => unknown> = {
  list_papers: () => papers,
  get_paper: (args) => papers.find((p) => p.id === args.paperId) ?? null,
  refresh_paper_publication: (args) => papers.find((p) => p.id === args.paperId) ?? null,
  list_folders: () => folders,
  list_reading_plans: () => [],
  list_jobs: () => [],
  get_settings: () => settings,
  list_custom_themes: () => [],
  get_themes_dir: () => "/mock/themes",
  library_storage_path: () => "/mock/papers",
  browser_extension_status: () => false,
};

declare global {
  interface Window {
    __TAURI_INTERNALS__?: {
      invoke: (cmd: string, args?: Record<string, unknown>, options?: unknown) => Promise<unknown>;
      transformCallback: (callback: (data: unknown) => unknown, once?: boolean) => number;
      unregisterCallback: (id: number) => void;
      convertFileSrc: (filePath: string, protocol?: string) => string;
    };
  }
}

function installMockTauri() {
  let nextCallbackId = 1;
  seedReadingProgress();
  window.__TAURI_INTERNALS__ = {
    invoke: async (cmd, args) => commands[cmd]?.(args ?? {}) ?? null,
    transformCallback: () => nextCallbackId++,
    unregisterCallback: () => {},
    convertFileSrc: (filePath) => filePath,
  };
  window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener: () => {} };
}

if (import.meta.env.DEV && !window.__TAURI_INTERNALS__) installMockTauri();
