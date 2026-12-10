/* 三套 Demo 共用的状态、渲染与交互。视觉差异全部由各方向的 theme.css 决定。 */
(function () {
  'use strict';

  var DATA = window.ZP_DATA;
  var ICON = window.ZP_ICON;
  var $ = function (s, r) { return (r || document).querySelector(s); };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  var NAV = [
    { id: 'library', label: '论文库', icon: 'book-open' },
    { id: 'timeline', label: '时间线', icon: 'calendar-days' },
    { id: 'search', label: '搜索', icon: 'search' },
    { id: 'ask', label: '问答', icon: 'message-square' },
    { id: 'help', label: '帮助', icon: 'circle-help' },
    { id: 'settings', label: '设置', icon: 'settings' }
  ];

  var MONO = {
    'NeurIPS': 'NIPS', 'ACL': 'ACL', 'EMNLP': 'ACL', 'CVPR': 'CVF', 'ICCV': 'CVF', 'ECCV': 'CVF',
    'ICML': 'ICML', 'ICLR': 'ICLR', 'AAAI': 'AAAI', 'VLDB': 'VLDB', 'USENIX Security': 'SEC',
    'SIGIR': 'ACM', 'KDD': 'ACM', 'CHI': 'ACM', 'JCDL': 'ACM', 'ACM Computing Surveys': 'ACM',
    'Interspeech': 'ISCA', 'MLSys': 'MLSys', 'Nature Machine Intelligence': 'NMI'
  };

  // ---------- 状态 ----------

  var state = {
    theme: 'light',
    view: { type: 'all', id: null },
    expanded: { f2: true, f4: true },
    query: '',
    filter: 'all',
    sortBy: 'created',
    layout: 'list',
    lang: 'original',
    selectionMode: false,
    selected: {},
    focusedId: null,
    menu: null,
    papers: DATA.papers.slice(),
    trash: DATA.trash.slice()
  };

  var toastTimer = null;

  function readHash() {
    var p = new URLSearchParams(location.hash.replace(/^#/, ''));
    var v = (p.get('view') || 'all').split(':');
    if (v[0] === 'folder' && DATA.folders.some(function (f) { return f.id === v[1]; })) state.view = { type: 'folder', id: v[1] };
    else if (['all', 'starred', 'uncategorized', 'trash'].indexOf(v[0]) >= 0) state.view = { type: v[0], id: null };
    state.query = p.get('q') || '';
    if (DATA.labels.filter[p.get('filter')]) state.filter = p.get('filter');
    if (DATA.labels.sort[p.get('sort')]) state.sortBy = p.get('sort');
    if (p.get('layout') === 'grid') state.layout = 'grid';
    if (p.get('lang') === 'zh') state.lang = 'zh';
    if (p.get('theme') === 'dark') state.theme = 'dark';
    (p.get('sel') || '').split(',').forEach(function (id) { if (id) state.selected[id] = true; });
    if (Object.keys(state.selected).length) state.selectionMode = true;
    state.focusedId = p.get('focus') || null;
  }

  function syncHash() {
    var p = new URLSearchParams();
    p.set('view', viewKey(state.view));
    if (state.query) p.set('q', state.query);
    if (state.filter !== 'all') p.set('filter', state.filter);
    if (state.sortBy !== 'created') p.set('sort', state.sortBy);
    if (state.layout !== 'list') p.set('layout', state.layout);
    if (state.lang !== 'original') p.set('lang', state.lang);
    var sel = Object.keys(state.selected);
    if (sel.length) p.set('sel', sel.join(','));
    if (state.focusedId) p.set('focus', state.focusedId);
    if (state.theme !== 'light') p.set('theme', state.theme);
    var h = '#' + p.toString();
    try { if (location.hash !== h) history.replaceState(null, '', h); } catch (e) { /* file:// 下个别浏览器不允许，忽略 */ }
    return h;
  }

  // ---------- 数据辅助 ----------

  function viewKey(v) { return v.type === 'folder' ? 'folder:' + v.id : v.type; }

  function folderById(id) { return DATA.folders.filter(function (f) { return f.id === id; })[0]; }

  function findPaper(id) {
    return state.papers.filter(function (p) { return p.id === id; })[0] || null;
  }

  function counts() {
    var c = { all: state.papers.length, starred: 0, uncategorized: 0, trash: state.trash.length, folders: {} };
    state.papers.forEach(function (p) {
      if (p.starred) c.starred++;
      if (!p.folders.length) c.uncategorized++;
      p.folders.forEach(function (id) { c.folders[id] = (c.folders[id] || 0) + 1; });
    });
    return c;
  }

  function matchesQuery(p) {
    var q = state.query.trim().toLowerCase();
    if (!q) return true;
    var hay = [p.title, p.title_zh, p.authors, p.venue, p.abstract, p.abstract_zh, p.doi, p.year].join(' ').toLowerCase();
    return q.split(/\s+/).every(function (t) { return hay.indexOf(t) >= 0; });
  }

  function visiblePapers() {
    var v = state.view;
    var list = state.papers.filter(function (p) {
      if (v.type === 'starred') return p.starred;
      if (v.type === 'uncategorized') return p.folders.length === 0;
      if (v.type === 'folder') return p.folders.indexOf(v.id) >= 0;
      return true;
    });
    if (state.filter === 'starred') list = list.filter(function (p) { return p.starred; });
    else if (state.filter !== 'all') list = list.filter(function (p) { return p.status === state.filter; });
    list = list.filter(matchesQuery);
    var by = state.sortBy;
    list.sort(function (a, b) {
      if (a.starred !== b.starred) return a.starred ? -1 : 1;
      if (by === 'title') return a.title.localeCompare(b.title, 'en');
      if (by === 'read') {
        var ra = a.lastRead == null ? 1e9 : a.lastRead, rb = b.lastRead == null ? 1e9 : b.lastRead;
        return ra - rb;
      }
      return a.created - b.created;
    });
    return list;
  }

  function relTime(days) {
    if (days == null) return '—';
    if (days < 1 / 24) return Math.max(1, Math.round(days * 1440)) + ' 分钟前';
    if (days < 1) return Math.round(days * 24) + ' 小时前';
    if (days < 2) return '昨天';
    if (days < 7) return Math.round(days) + ' 天前';
    var d = new Date(Date.now() - days * 864e5);
    return (d.getMonth() + 1) + '月' + d.getDate() + '日';
  }

  function readDuration(min) {
    if (min < 60) return min + ' 分钟';
    var h = Math.floor(min / 60), m = min % 60;
    return m ? h + ' 小时 ' + m + ' 分' : h + ' 小时';
  }

  function viewTitle() {
    var v = state.view;
    if (v.type === 'folder') return folderById(v.id).name;
    return { all: '全部论文', starred: '收藏', uncategorized: '未分类', trash: '回收站' }[v.type];
  }

  // ---------- 局部片段 ----------

  function venueBadge(p) {
    var mono = MONO[p.venue] || p.venue.slice(0, 4).toUpperCase();
    return '<span class="venue-badge" data-status="' + p.status + '" title="' + esc(p.venue) + '">' +
      '<span class="venue-mono' + (mono.length > 4 ? ' is-long' : '') + '">' + mono + '</span><i class="status-mark"></i></span>';
  }

  /* 迷你首页：按论文 id 生成固定的伪随机版面，颜色由主题的 CSS 变量决定 */
  function thumbSvg(p) {
    var seed = 7;
    for (var i = 0; i < p.id.length; i++) seed = (seed * 33 + p.id.charCodeAt(i)) % 100003;
    function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    var out = '<rect class="t-page" x="0" y="0" width="60" height="80" rx="3"/>';
    var y = 9;
    for (var t = 0; t < 2; t++) {
      out += '<rect class="t-ink" x="9" y="' + y + '" width="' + (34 + rnd() * 16).toFixed(1) + '" height="3.4" rx="1.7"/>';
      y += 6;
    }
    out += '<rect class="t-ink2" x="16" y="' + (y + 1) + '" width="28" height="2" rx="1"/>';
    y += 9;
    var figH = 12 + rnd() * 10, figY = 71 - figH;
    if (rnd() > 0.45) out += '<rect class="t-fig" x="9" y="' + figY.toFixed(1) + '" width="42" height="' + figH.toFixed(1) + '" rx="1.5"/>';
    else out += '<rect class="t-fig" x="9" y="' + figY.toFixed(1) + '" width="19" height="' + figH.toFixed(1) + '" rx="1.5"/><rect class="t-fig" x="32" y="' + figY.toFixed(1) + '" width="19" height="' + figH.toFixed(1) + '" rx="1.5"/>';
    while (y < figY - 4) {
      out += '<rect class="t-ink2" x="9" y="' + y.toFixed(1) + '" width="' + (30 + rnd() * 12).toFixed(1) + '" height="1.8" rx="0.9"/>';
      y += 4.2;
    }
    return '<svg viewBox="0 0 60 80" aria-hidden="true">' + out + '</svg>';
  }

  function thumb(p) {
    return p.hasPdf
      ? '<span class="paper-thumb">' + thumbSvg(p) + '</span>'
      : '<span class="paper-thumb is-missing">' + ICON('file-text') + '</span>';
  }

  function chips(p) {
    var out = '';
    if (!p.hasPdf) out += '<span class="chip chip-warn">缺少 PDF</span>';
    if (p.parse === 'parsing') out += '<span class="chip chip-info">' + ICON('loader-circle') + '解析中 ' + Math.round((p.parseProgress || 0) * 100) + '%</span>';
    if (p.parse === 'failed') out += '<span class="chip chip-error">' + ICON('alert-circle') + '解析失败</span>';
    if (p.due) out += '<span class="chip chip-due">' + ICON('clock') + esc(p.due) + '</span>';
    return out;
  }

  function star(p) {
    return '<button type="button" class="star' + (p.starred ? ' is-on' : '') + '" data-action="star" data-id="' + p.id + '" title="' + (p.starred ? '取消收藏' : '收藏论文') + '" aria-label="' + (p.starred ? '取消收藏' : '收藏论文') + '" aria-pressed="' + p.starred + '">' + ICON('star') + '</button>';
  }

  function folderChips(p) {
    if (!p.folders.length) return '<span class="is-none">—</span>';
    return p.folders.slice(0, 2).map(function (id) {
      var f = folderById(id);
      return '<span class="folder-chip"><i style="--c:' + f.color + '"></i>' + esc(f.name) + '</span>';
    }).join('');
  }

  // ---------- 渲染 ----------

  function buildShell() {
    $('#window').innerHTML =
      '<div class="titlebar">' +
        '<div class="traffic-lights" aria-hidden="true"><i class="tl tl-close"></i><i class="tl tl-min"></i><i class="tl tl-zoom"></i></div>' +
        '<div class="window-title">ZoomPaper</div>' +
      '</div>' +
      '<div class="app">' +
        '<nav class="nav-rail" id="nav-rail" aria-label="主导航"></nav>' +
        '<aside class="folder-sidebar" id="folder-sidebar" aria-label="论文分类"></aside>' +
        '<section class="content">' +
          '<header class="top-bar" id="top-bar">' +
            '<div class="top-title"><h1 id="view-title"></h1><span class="top-count" id="view-count"></span></div>' +
            '<div class="search" role="search">' + ICON('search', 'search-icon') +
              '<input id="search" type="text" placeholder="搜索标题、作者、期刊" autocomplete="off" spellcheck="false" aria-label="搜索论文">' +
              '<kbd class="search-kbd">/</kbd>' +
              '<button type="button" class="search-clear" data-action="clear-query" aria-label="清空搜索">' + ICON('x') + '</button>' +
            '</div>' +
            '<div class="top-controls">' +
              '<button type="button" class="control control-select" id="filter-btn" data-action="dropdown" data-name="filter" aria-haspopup="listbox"><span id="filter-label"></span>' + ICON('chevron-down') + '</button>' +
              '<button type="button" class="control control-select" id="sort-btn" data-action="dropdown" data-name="sort" aria-haspopup="listbox"><span id="sort-label"></span>' + ICON('chevron-down') + '</button>' +
              '<div class="seg" role="group" aria-label="布局">' +
                '<button type="button" data-action="layout" data-layout="list" title="列表视图" aria-label="列表视图">' + ICON('list') + '</button>' +
                '<button type="button" data-action="layout" data-layout="grid" title="卡片视图" aria-label="卡片视图">' + ICON('layout-grid') + '</button>' +
              '</div>' +
              '<button type="button" class="icon-btn" id="select-btn" data-action="toggle-select" title="多选论文" aria-label="多选论文" aria-pressed="false">' + ICON('list-checks') + '</button>' +
              '<button type="button" class="btn-import" id="import-btn" data-action="import" title="导入论文">' + ICON('upload') + '<span class="btn-label">导入</span></button>' +
              '<button type="button" class="btn-danger" id="empty-trash-btn" data-action="empty-trash">' + ICON('trash-2') + '<span>清空回收站</span></button>' +
            '</div>' +
          '</header>' +
          '<div class="workspace">' +
            '<main class="list-area" id="list-area"></main>' +
            '<aside class="paper-inspector" id="inspector" aria-label="论文预览"></aside>' +
          '</div>' +
        '</section>' +
      '</div>' +
      '<div class="overlay-layer" id="overlay"></div>' +
      '<div class="toast-layer" id="toast-layer"></div>' +
      '<div class="drop-overlay" id="drop-overlay">' + ICON('upload') + '<span>松开以导入 PDF</span></div>' +
      '<input type="file" id="file-input" accept=".pdf,application/pdf" multiple hidden>';
  }

  function renderNav() {
    $('#nav-rail').innerHTML =
      '<div class="logo" aria-hidden="true">Z</div>' +
      '<div class="nav-items">' + NAV.map(function (n) {
        var active = n.id === 'library';
        return '<button type="button" class="nav-item' + (active ? ' is-active' : '') + '" data-action="nav" data-nav="' + n.id + '" title="' + n.label + '" aria-label="' + n.label + '"' + (active ? ' aria-current="page"' : '') + '>' + ICON(n.icon) + '</button>';
      }).join('') + '</div>' +
      '<button type="button" class="nav-item nav-theme" data-action="theme" title="切换深色 / 浅色" aria-label="切换深色 / 浅色">' + ICON(state.theme === 'dark' ? 'sun' : 'moon') + '</button>';
  }

  function smartItem(type, label, icon, count) {
    return '<button type="button" class="side-item' + (viewKey(state.view) === type ? ' is-active' : '') + '" data-action="view" data-view="' + type + '">' +
      '<span class="side-icon">' + ICON(icon) + '</span><span class="side-name">' + label + '</span><span class="side-count">' + count + '</span></button>';
  }

  function folderRow(f, depth, c) {
    var kids = DATA.folders.filter(function (x) { return x.parent === f.id; });
    var open = !!state.expanded[f.id];
    var active = viewKey(state.view) === 'folder:' + f.id;
    return '<div class="folder-node">' +
      '<div class="side-item folder-row' + (active ? ' is-active' : '') + '" style="--depth:' + depth + '" role="button" tabindex="0" data-action="view" data-view="folder:' + f.id + '">' +
        (kids.length
          ? '<span class="folder-twisty' + (open ? ' is-open' : '') + '" role="button" tabindex="0" data-action="toggle-folder" data-id="' + f.id + '" aria-label="展开或收起">' + ICON('chevron-right') + '</span>'
          : '<span class="folder-twisty is-leaf"></span>') +
        '<span class="folder-icon" style="--c:' + f.color + '">' + ICON(open && kids.length ? 'folder-open' : 'folder') + '</span>' +
        '<span class="side-name">' + esc(f.name) + '</span>' +
        (f.tags.length ? '<span class="side-tag">' + esc(f.tags[0]) + '</span>' : '') +
        '<span class="side-count">' + (c.folders[f.id] || 0) + '</span>' +
      '</div>' +
      (kids.length && open ? '<div class="folder-children">' + kids.map(function (x) { return folderRow(x, depth + 1, c); }).join('') + '</div>' : '') +
    '</div>';
  }

  function renderSidebar() {
    var c = counts();
    var roots = DATA.folders.filter(function (f) { return !f.parent; });
    $('#folder-sidebar').innerHTML =
      '<div class="sidebar-section">' +
        smartItem('all', '全部论文', 'book-marked', c.all) +
        smartItem('starred', '收藏', 'star', c.starred) +
        smartItem('uncategorized', '未分类', 'inbox', c.uncategorized) +
        smartItem('trash', '回收站', 'trash-2', c.trash) +
      '</div>' +
      '<div class="sidebar-section">' +
        '<div class="sidebar-label">文件夹</div>' +
        roots.map(function (f) { return folderRow(f, 0, c); }).join('') +
      '</div>' +
      '<button type="button" class="sidebar-add" data-action="new-folder" title="新建文件夹" aria-label="新建文件夹">' + ICON('folder-plus') + '</button>';
  }

  function renderTopBar() {
    var trash = state.view.type === 'trash';
    var list = trash ? state.trash : visiblePapers();
    var bar = $('#top-bar');
    bar.classList.toggle('is-trash', trash);
    $('#view-title').textContent = viewTitle();
    $('#view-count').textContent = list.length + ' 篇';
    var search = $('#search');
    if (search.value !== state.query) search.value = state.query;
    search.parentNode.classList.toggle('has-query', !!state.query);
    $('#filter-label').textContent = DATA.labels.filter[state.filter];
    $('#sort-label').textContent = DATA.labels.sort[state.sortBy];
    $('#filter-btn').classList.toggle('is-filtered', state.filter !== 'all');
    bar.querySelectorAll('[data-action="layout"]').forEach(function (b) {
      var on = b.getAttribute('data-layout') === state.layout;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on);
    });
    var sel = $('#select-btn');
    sel.classList.toggle('is-active', state.selectionMode);
    sel.setAttribute('aria-pressed', state.selectionMode);
    $('#empty-trash-btn').disabled = !state.trash.length;
  }

  function rowHtml(p) {
    var checked = !!state.selected[p.id];
    var cls = 'paper-row is-' + p.status + (state.focusedId === p.id && !state.selectionMode ? ' is-focused' : '') + (checked ? ' is-checked' : '');
    return '<div class="' + cls + '" role="row" tabindex="0" data-action="row" data-id="' + p.id + '" aria-selected="' + (state.selectionMode ? checked : state.focusedId === p.id) + '">' +
      '<span class="col-check" role="cell"><span class="checkbox">' + ICON('check') + '</span></span>' +
      '<span class="col-title" role="cell">' + thumb(p) +
        '<span class="title-stack">' +
          '<span class="title-line">' +
            '<span class="status-ring" style="--p:' + p.progress + '"></span>' +
            venueBadge(p) +
            '<span class="paper-title">' + esc(p.title) + '</span>' +
            chips(p) + star(p) +
          '</span>' +
          '<span class="title-meta">' + esc(p.authors) + ' · ' + esc(p.venue) + ' ' + p.year + '</span>' +
          '<span class="progress"><i style="width:' + Math.round(p.progress * 100) + '%"></i></span>' +
        '</span>' +
      '</span>' +
      '<span class="col-venue" role="cell">' + esc(p.venue) + '</span>' +
      '<span class="col-folder" role="cell">' + folderChips(p) + '</span>' +
      '<span class="col-read" role="cell">' + relTime(p.lastRead) + '</span>' +
      '<span class="col-more" role="cell"><button type="button" class="icon-btn" data-action="menu" data-id="' + p.id + '" aria-label="更多操作" title="更多操作">' + ICON('more-horizontal') + '</button></span>' +
    '</div>';
  }

  function cardHtml(p) {
    var cls = 'paper-card is-' + p.status + (state.focusedId === p.id ? ' is-focused' : '') + (state.selected[p.id] ? ' is-checked' : '');
    return '<div class="' + cls + '" role="button" tabindex="0" data-action="row" data-id="' + p.id + '">' +
      '<span class="card-thumb">' + thumb(p) + '</span>' +
      '<span class="card-main">' +
        '<span class="card-head">' + venueBadge(p) + '<span class="card-title">' + esc(p.title) + '</span>' + star(p) + '</span>' +
        '<span class="card-meta">' + esc(p.authors) + '</span>' +
        '<span class="card-venue">' + esc(p.venue) + ' ' + p.year + '</span>' +
        '<span class="card-foot">' + folderChips(p) + '<span class="card-time">' + relTime(p.lastRead) + '</span></span>' +
      '</span>' +
    '</div>';
  }

  function trashHtml() {
    if (!state.trash.length) return '';
    return '<div class="trash-list">' +
      '<div class="trash-head"><span>标题</span><span>删除时间</span><span></span></div>' +
      state.trash.map(function (p) {
        return '<div class="trash-row" data-id="' + p.id + '">' +
          '<span class="trash-title">' + venueBadge(p) + '<span class="paper-title">' + esc(p.title) + '</span></span>' +
          '<span class="trash-date">' + relTime(p.deleted) + '删除</span>' +
          '<span class="trash-actions">' +
            '<button type="button" class="btn" data-action="restore" data-id="' + p.id + '">' + ICON('rotate-ccw') + '还原</button>' +
            '<button type="button" class="btn is-danger" data-action="purge" data-id="' + p.id + '">' + ICON('trash-2') + '永久删除</button>' +
          '</span>' +
        '</div>';
      }).join('') + '</div>';
  }

  function renderList() {
    var area = $('#list-area');
    var html = '';
    if (state.view.type === 'trash') {
      html = trashHtml();
    } else {
      var list = visiblePapers();
      if (state.selectionMode && Object.keys(state.selected).length) {
        var n = Object.keys(state.selected).length;
        html += '<div class="bulk-bar" role="toolbar" aria-label="批量操作">' +
          '<span class="bulk-count">已选 ' + n + ' 篇</span><span class="bulk-sep"></span>' +
          '<button type="button" data-action="bulk-open">' + ICON('external-link') + '打开</button>' +
          '<button type="button" data-action="bulk-read">' + ICON('check') + '标记已读</button>' +
          '<button type="button" data-action="dropdown" data-name="bulk-folder">' + ICON('folder-plus') + '添加到文件夹</button>' +
          '<button type="button" class="is-danger" data-action="bulk-delete">' + ICON('trash-2') + '删除</button>' +
          '<span class="bulk-sep"></span>' +
          '<button type="button" class="icon-btn" data-action="clear-selection" aria-label="退出多选" title="退出多选（Esc）">' + ICON('x') + '</button>' +
        '</div>';
      }
      if (state.layout === 'grid') {
        html += '<div class="paper-grid">' + list.map(cardHtml).join('') + '</div>';
      } else {
        html += '<div class="paper-table' + (state.selectionMode ? ' is-selecting' : '') + '" role="table">' +
          '<div class="paper-head" role="row"><span class="col-check"></span><span class="col-title">标题</span><span class="col-venue">期刊 / 会议</span><span class="col-folder">文件夹</span><span class="col-read">最后阅读</span><span class="col-more"></span></div>' +
          list.map(rowHtml).join('') + '</div>';
      }
    }
    var scroller = $('.list-scroll', area);
    var top = scroller ? scroller.scrollTop : 0;
    area.innerHTML = '<div class="list-scroll" id="list-scroll">' + html + '</div>';
    $('#list-scroll').scrollTop = top;
  }

  function metaRow(label, value) { return '<dt>' + label + '</dt><dd>' + value + '</dd>'; }

  function renderInspector() {
    var el = $('#inspector');
    var p = state.view.type === 'trash' ? null : findPaper(state.focusedId);
    var show = !!p && state.layout === 'list' && !state.selectionMode;
    el.hidden = !show;
    if (!show) { el.innerHTML = ''; return; }
    var zh = state.lang === 'zh';
    var title = zh && p.title_zh ? p.title_zh : p.title;
    var abstract = zh && p.abstract_zh ? p.abstract_zh : p.abstract;
    var parseText = { ready: '已完成', parsing: '解析中 ' + Math.round((p.parseProgress || 0) * 100) + '%', failed: '解析失败' }[p.parse];
    el.innerHTML =
      '<div class="inspector-resize" data-action="resize" title="拖动调整宽度"></div>' +
      '<div class="inspector-head">' +
        '<div class="seg seg-lang" role="group" aria-label="标题与摘要语言">' +
          '<button type="button" data-action="lang" data-lang="original"' + (zh ? '' : ' class="is-active"') + '>原文</button>' +
          '<button type="button" data-action="lang" data-lang="zh"' + (zh ? ' class="is-active"' : '') + '>中文</button>' +
        '</div>' +
        '<button type="button" class="icon-btn" data-action="close-inspector" aria-label="关闭预览" title="关闭预览">' + ICON('panel-right-close') + '</button>' +
      '</div>' +
      '<div class="inspector-body">' +
        '<div class="inspector-thumb">' + thumb(p) + '</div>' +
        '<h2 class="inspector-title">' + esc(title) + '</h2>' +
        '<p class="inspector-authors">' + esc(p.authors) + '</p>' +
        '<div class="inspector-actions">' +
          '<button type="button" class="btn btn-primary" data-action="open" data-id="' + p.id + '">' + ICON('book-open') + '打开</button>' +
          '<button type="button" class="btn" data-action="star" data-id="' + p.id + '">' + ICON('star') + (p.starred ? '已收藏' : '收藏') + '</button>' +
          '<button type="button" class="btn" data-action="dropdown" data-name="folders" data-id="' + p.id + '">' + ICON('folder-plus') + '文件夹</button>' +
          (p.hasPdf ? '' : '<button type="button" class="btn" data-action="attach" data-id="' + p.id + '">' + ICON('file-plus') + '补挂 PDF</button>') +
        '</div>' +
        '<dl class="meta-grid">' +
          metaRow('状态', '<span class="status-pill" data-status="' + p.status + '"><i></i>' + DATA.labels.status[p.status] + '</span>') +
          metaRow('期刊', esc(p.venue) + ' ' + p.year) +
          metaRow('解析', parseText + (p.parse === 'failed' ? ' <button type="button" class="link" data-action="reparse" data-id="' + p.id + '">重新解析</button>' : '')) +
          metaRow('阅读时长', p.readMin ? readDuration(p.readMin) : '—') +
          metaRow('最后阅读', relTime(p.lastRead)) +
          metaRow('文件夹', folderChips(p)) +
          metaRow('DOI', '<span class="doi">' + esc(p.doi) + '</span>') +
        '</dl>' +
        '<h3 class="inspector-section">摘要</h3>' +
        '<p class="abstract">' + esc(abstract) + '</p>' +
        (zh && !p.title_zh ? '<p class="abstract is-hint">暂无中文译文。</p>' : '') +
      '</div>';
  }

  function menuItem(action, label, opts) {
    opts = opts || {};
    return '<button type="button" class="menu-item' + (opts.checked ? ' is-checked' : '') + (opts.danger ? ' is-danger' : '') + '"' +
      (opts.action || action ? ' data-action="' + (opts.action || action) + '"' : '') +
      (opts.value != null ? ' data-value="' + opts.value + '"' : '') +
      (opts.id != null ? ' data-id="' + opts.id + '"' : '') + '>' +
      (opts.checked != null ? '<span class="menu-check">' + ICON('check') + '</span>' : '') +
      (opts.icon ? ICON(opts.icon) : '') +
      '<span class="menu-text">' + label + '</span>' +
      (opts.hint ? '<span class="menu-hint">' + opts.hint + '</span>' : '') +
    '</button>';
  }

  function dropdownHtml(m) {
    var out = '';
    if (m.name === 'filter') {
      out = Object.keys(DATA.labels.filter).map(function (k) {
        return menuItem('set-filter', DATA.labels.filter[k], { value: k, checked: state.filter === k });
      }).join('');
    } else if (m.name === 'sort') {
      out = Object.keys(DATA.labels.sort).map(function (k) {
        return menuItem('set-sort', DATA.labels.sort[k], { value: k, checked: state.sortBy === k });
      }).join('');
    } else if (m.name === 'folders') {
      var p = findPaper(m.id);
      out = '<div class="menu-label">所属文件夹</div>' + DATA.folders.map(function (f) {
        return menuItem('toggle-membership', esc(f.name), { id: f.id, checked: p.folders.indexOf(f.id) >= 0, value: m.id });
      }).join('');
    } else if (m.name === 'bulk-folder') {
      out = '<div class="menu-label">添加到</div>' + DATA.folders.map(function (f) {
        return menuItem('bulk-add-folder', esc(f.name), { id: f.id });
      }).join('');
    }
    return '<div class="menu dropdown-menu" role="menu">' + out + '</div>';
  }

  function contextHtml(m) {
    var p = findPaper(m.id);
    return '<div class="menu context-menu" role="menu">' +
      menuItem('open', '打开', { id: p.id, icon: 'book-open', hint: '⏎' }) +
      menuItem('ctx-folder', '添加到文件夹…', { id: p.id, icon: 'folder-plus' }) +
      menuItem('ctx-plan', '加入阅读计划', { id: p.id, icon: 'calendar-days' }) +
      menuItem('ctx-export', '导出笔记', { id: p.id, icon: 'download' }) +
      '<div class="menu-sep"></div>' +
      '<div class="menu-label">阅读状态</div>' +
      ['unread', 'reading', 'read'].map(function (s) {
        return menuItem('set-status', DATA.labels.status[s], { id: p.id, value: s, checked: p.status === s });
      }).join('') +
      '<div class="menu-sep"></div>' +
      (p.parse === 'failed' ? menuItem('reparse', '重新解析', { id: p.id, icon: 'file-search' }) : '') +
      menuItem('delete', '删除', { id: p.id, icon: 'trash-2', danger: true }) +
    '</div>';
  }

  function placeMenu(el, x, y) {
    var win = $('#window').getBoundingClientRect();
    var w = el.offsetWidth, h = el.offsetHeight;
    var left = Math.max(6, Math.min(x, win.width - w - 6));
    var top = Math.max(6, Math.min(y, win.height - h - 6));
    el.style.left = left + 'px';
    el.style.top = top + 'px';
  }

  function renderOverlay() {
    var layer = $('#overlay');
    if (!state.menu) { layer.innerHTML = ''; return; }
    var m = state.menu;
    if (m.kind === 'context') {
      layer.innerHTML = contextHtml(m);
      placeMenu($('.menu', layer), m.x, m.y);
    } else {
      layer.innerHTML = dropdownHtml(m);
      var a = m.anchor.getBoundingClientRect(), win = $('#window').getBoundingClientRect();
      placeMenu($('.menu', layer), a.left - win.left, a.bottom - win.top + 5);
      if (m.name === 'folders' || m.name === 'bulk-folder') {
        var menu = $('.menu', layer).getBoundingClientRect();
        placeMenu($('.menu', layer), a.left - win.left, a.top - win.top - menu.height - 5);
      }
    }
  }

  function renderSwitcher(hash) {
    var el = $('#switcher');
    if (!el) return;
    if (/[?&]noswitch/.test(location.search)) { el.hidden = true; return; }
    var dirs = { a: '通透', b: '温润', c: '克制' };
    var cur = document.body.getAttribute('data-direction');
    el.innerHTML = '<span class="sw-label">方案</span>' + Object.keys(dirs).map(function (d) {
      return '<a class="sw-item' + (d === cur ? ' is-current' : '') + '" href="../' + d + '/index.html' + hash + '" title="切换到方案 ' + d.toUpperCase() + '（Alt+' + (d === 'a' ? 1 : d === 'b' ? 2 : 3) + '）">' + d.toUpperCase() + '<span>' + dirs[d] + '</span></a>';
    }).join('') +
    '<span class="sw-sep"></span>' +
    '<button type="button" class="sw-theme" data-action="theme" title="切换深色 / 浅色">' + ICON(state.theme === 'dark' ? 'sun' : 'moon') + '</button>' +
    '<span class="sw-note">示例数据</span>';
  }

  function render() {
    document.body.setAttribute('data-theme', state.theme);
    renderNav();
    renderSidebar();
    renderTopBar();
    renderList();
    renderInspector();
    renderOverlay();
    renderSwitcher(syncHash());
  }

  // ---------- 行为 ----------

  function toast(text) {
    var layer = $('#toast-layer');
    var el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.textContent = text;
    layer.appendChild(el);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { if (el.parentNode) el.remove(); }, 2400);
  }

  function keepFocusInList() {
    if (state.view.type === 'trash') { state.focusedId = null; return; }
    var list = visiblePapers();
    if (!list.some(function (p) { return p.id === state.focusedId; })) {
      state.focusedId = list.length ? list[0].id : null;
    }
  }

  function exitSelection() {
    state.selectionMode = false;
    state.selected = {};
  }

  function setView(key) {
    var v = key.split(':');
    state.view = v[0] === 'folder' ? { type: 'folder', id: v[1] } : { type: v[0], id: null };
    exitSelection();
    keepFocusInList();
  }

  function selectedIds() {
    return Object.keys(state.selected).filter(function (id) { return !!findPaper(id); });
  }

  function moveToTrash(ids) {
    ids.forEach(function (id) {
      var i = state.papers.findIndex(function (p) { return p.id === id; });
      if (i < 0) return;
      var p = state.papers.splice(i, 1)[0];
      p.deleted = 0;
      state.trash.unshift(p);
    });
    exitSelection();
    keepFocusInList();
    toast(ids.length > 1 ? '已移到回收站 ' + ids.length + ' 篇' : '已移到回收站');
  }

  function setStatus(ids, status) {
    ids.forEach(function (id) {
      var p = findPaper(id);
      if (!p) return;
      p.status = status;
      p.progress = status === 'read' ? 1 : status === 'unread' ? 0 : Math.max(p.progress, 0.15);
      if (status === 'unread') p.lastRead = null;
      else if (p.lastRead == null) p.lastRead = 0;
    });
  }

  function simulateParse(p) {
    var timer = setInterval(function () {
      p.parseProgress = Math.min(1, (p.parseProgress || 0) + 0.08);
      if (p.parseProgress >= 1) { p.parse = 'ready'; clearInterval(timer); toast('解析完成：' + p.title.slice(0, 28) + '…'); }
      render();
    }, 280);
  }

  function importFiles(names) {
    if (!names.length) return;
    names.forEach(function (name, i) {
      var p = {
        id: 'n' + Date.now() + i,
        title: name.replace(/\.pdf$/i, '') || '未命名论文',
        title_zh: '', authors: '作者待解析', venue: '待补全', year: new Date().getFullYear(), doi: '—',
        status: 'unread', starred: false, parse: 'parsing', parseProgress: 0, hasPdf: true,
        folders: state.view.type === 'folder' ? [state.view.id] : [],
        created: 0, lastRead: null, readMin: 0, progress: 0,
        abstract: '解析完成后显示摘要。', abstract_zh: ''
      };
      state.papers.unshift(p);
      simulateParse(p);
    });
    state.focusedId = null;
    keepFocusInList();
    toast('已导入 ' + names.length + ' 篇，正在后台解析');
  }

  function toggleDropdown(el) {
    var name = el.getAttribute('data-name');
    if (state.menu && state.menu.kind === 'dropdown' && state.menu.name === name) { state.menu = null; return; }
    state.menu = { kind: 'dropdown', name: name, anchor: el, id: el.getAttribute('data-id') };
  }

  function openContextMenu(id, x, y) {
    var win = $('#window').getBoundingClientRect();
    state.menu = { kind: 'context', id: id, x: x - win.left, y: y - win.top };
    renderOverlay();
  }

  function handle(action, el) {
    var id = el.getAttribute('data-id');
    var value = el.getAttribute('data-value');
    switch (action) {
      case 'nav':
        if (el.getAttribute('data-nav') !== 'library') toast('本演示仅包含论文库页面');
        break;
      case 'theme':
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        break;
      case 'view':
        setView(el.getAttribute('data-view'));
        break;
      case 'toggle-folder':
        state.expanded[id] = !state.expanded[id];
        break;
      case 'new-folder':
        toast('演示：新建文件夹');
        break;
      case 'layout':
        state.layout = el.getAttribute('data-layout');
        keepFocusInList();
        break;
      case 'toggle-select':
        state.selectionMode = !state.selectionMode;
        if (!state.selectionMode) state.selected = {};
        break;
      case 'clear-query':
        state.query = '';
        keepFocusInList();
        break;
      case 'dropdown':
        toggleDropdown(el);
        break;
      case 'set-filter':
        state.filter = value;
        keepFocusInList();
        break;
      case 'set-sort':
        state.sortBy = value;
        break;
      case 'row':
        if (state.selectionMode) {
          if (state.selected[id]) delete state.selected[id]; else state.selected[id] = true;
        } else {
          state.focusedId = id;
        }
        break;
      case 'star':
        var sp = findPaper(id);
        if (sp) { sp.starred = !sp.starred; keepFocusInList(); }
        break;
      case 'menu':
        var r = el.getBoundingClientRect();
        openContextMenu(id, r.left, r.bottom + 4);
        return;
      case 'open':
        toast('打开论文（演示）');
        break;
      case 'lang':
        state.lang = el.getAttribute('data-lang');
        break;
      case 'close-inspector':
        state.focusedId = null;
        break;
      case 'attach':
        var ap = findPaper(id);
        if (ap) { ap.hasPdf = true; toast('已补挂 PDF'); }
        break;
      case 'reparse':
        var rp = findPaper(id);
        if (rp) { rp.parse = 'parsing'; rp.parseProgress = 0; simulateParse(rp); }
        break;
      case 'set-status':
        setStatus([id], value);
        break;
      case 'ctx-folder':
        state.menu = { kind: 'dropdown', name: 'folders', anchor: $('#inspector [data-name="folders"]'), id: id };
        renderOverlay();
        return;
      case 'ctx-plan':
        toast('已加入阅读计划（演示）');
        break;
      case 'ctx-export':
        toast('已导出笔记（演示）');
        break;
      case 'delete':
        moveToTrash([id]);
        break;
      case 'toggle-membership':
        var mp = findPaper(value);
        if (mp) {
          var i = mp.folders.indexOf(id);
          if (i >= 0) mp.folders.splice(i, 1); else mp.folders.push(id);
          toast(i >= 0 ? '已移出文件夹' : '已添加到文件夹');
        }
        break;
      case 'bulk-add-folder':
        selectedIds().forEach(function (sid) {
          var bp = findPaper(sid);
          if (bp && bp.folders.indexOf(id) < 0) bp.folders.push(id);
        });
        toast('已添加到「' + folderById(id).name + '」');
        break;
      case 'bulk-open':
        toast('已在标签中打开 ' + selectedIds().length + ' 篇（演示）');
        break;
      case 'bulk-read':
        setStatus(selectedIds(), 'read');
        exitSelection();
        toast('已标记为已读');
        break;
      case 'bulk-delete':
        moveToTrash(selectedIds());
        break;
      case 'clear-selection':
        exitSelection();
        break;
      case 'restore':
        var ti = state.trash.findIndex(function (p) { return p.id === id; });
        if (ti >= 0) { state.papers.unshift(state.trash.splice(ti, 1)[0]); toast('已还原'); }
        break;
      case 'purge':
        state.trash = state.trash.filter(function (p) { return p.id !== id; });
        toast('已永久删除');
        break;
      case 'empty-trash':
        state.trash = [];
        toast('已清空回收站');
        break;
      case 'import':
        $('#file-input').click();
        return;
      case 'resize':
        return;
    }
    render();
  }

  function startResize(e, handleEl) {
    e.preventDefault();
    var insp = $('#inspector');
    var area = $('#list-area').getBoundingClientRect();
    var startX = e.clientX, startW = insp.getBoundingClientRect().width;
    var max = Math.min(560, area.width * 0.5);
    function move(ev) {
      var w = Math.max(260, Math.min(max, startW + (startX - ev.clientX)));
      insp.style.setProperty('--inspector-w', w + 'px');
    }
    function up() {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      document.body.classList.remove('is-resizing');
    }
    document.body.classList.add('is-resizing');
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  function bind() {
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-action]');
      if (!el) {
        if (state.menu) { state.menu = null; renderOverlay(); }
        return;
      }
      var action = el.getAttribute('data-action');
      if (action === 'resize') return;
      if (state.menu && action !== 'dropdown') { state.menu = null; renderOverlay(); }
      handle(action, el);
    });

    document.addEventListener('dblclick', function (e) {
      var row = e.target.closest('.paper-row, .paper-card');
      if (row && !state.selectionMode && !e.target.closest('button')) toast('打开论文（演示）');
    });

    document.addEventListener('contextmenu', function (e) {
      e.preventDefault();
      var row = e.target.closest('.paper-row, .paper-card');
      if (row && state.view.type !== 'trash') openContextMenu(row.getAttribute('data-id'), e.clientX, e.clientY);
      else if (state.menu) { state.menu = null; renderOverlay(); }
    });

    document.addEventListener('keydown', function (e) {
      var inInput = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
      var mod = e.metaKey || e.ctrlKey;
      if ((e.key === '/' && !inInput) || (mod && e.key.toLowerCase() === 'f')) {
        e.preventDefault();
        $('#search').focus();
        $('#search').select();
        return;
      }
      if (e.key === 'Escape') {
        if (state.menu) { state.menu = null; renderOverlay(); }
        else if (inInput) e.target.blur();
        else if (state.selectionMode) { exitSelection(); render(); }
        else if (state.focusedId) { state.focusedId = null; render(); }
        return;
      }
      if (inInput) return;
      if (e.altKey && /^[123]$/.test(e.key)) {
        var d = { '1': 'a', '2': 'b', '3': 'c' }[e.key];
        var a = $('.sw-item[href*="/' + d + '/"]');
        if (a) location.href = a.getAttribute('href');
        return;
      }
      if (mod && e.key.toLowerCase() === 'a' && state.view.type !== 'trash') {
        e.preventDefault();
        state.selectionMode = true;
        state.selected = {};
        visiblePapers().forEach(function (p) { state.selected[p.id] = true; });
        render();
        return;
      }
      if ((e.key === 'Enter' || e.key === ' ') && e.target.getAttribute('role') === 'button' && !e.target.closest('.paper-row, .paper-card')) {
        e.preventDefault();
        e.target.click();
        return;
      }
      if (e.key === 'Enter' && e.target.classList.contains('paper-row') && !state.selectionMode) toast('打开论文（演示）');
      if (e.key === 'Delete' || e.key === 'Backspace') {
        var ids = state.selectionMode ? selectedIds() : [];
        if (ids.length) { e.preventDefault(); moveToTrash(ids); render(); }
      }
    });

    document.addEventListener('pointerdown', function (e) {
      var handleEl = e.target.closest('[data-action="resize"]');
      if (handleEl) startResize(e, handleEl);
    });

    document.addEventListener('input', function (e) {
      if (e.target.id !== 'search') return;
      state.query = e.target.value;
      keepFocusInList();
      renderTopBar();
      renderList();
      renderInspector();
      renderSwitcher(syncHash());
    });

    $('#file-input').addEventListener('change', function (e) {
      var names = Array.prototype.map.call(e.target.files, function (f) { return f.name; });
      e.target.value = '';
      importFiles(names);
      render();
    });

    var win = $('#window');
    var dragDepth = 0;
    win.addEventListener('dragenter', function (e) { e.preventDefault(); dragDepth++; $('#drop-overlay').classList.add('is-visible'); });
    win.addEventListener('dragover', function (e) { e.preventDefault(); });
    win.addEventListener('dragleave', function () { dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) $('#drop-overlay').classList.remove('is-visible'); });
    win.addEventListener('drop', function (e) {
      e.preventDefault();
      dragDepth = 0;
      $('#drop-overlay').classList.remove('is-visible');
      var names = e.dataTransfer && e.dataTransfer.files ? Array.prototype.map.call(e.dataTransfer.files, function (f) { return f.name; }) : [];
      importFiles(names);
      render();
    });
  }

  // ---------- 启动 ----------

  readHash();
  buildShell();
  bind();
  keepFocusInList();
  render();
})();
