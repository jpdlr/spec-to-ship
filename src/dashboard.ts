import type { TaskGraph, TaskNode } from "./types.js";

const esc = (v: string): string =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
   .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const statusText = (s: string): string =>
  s === "in_progress" ? "In Progress" : s === "done" ? "Done" : "Todo";

const badgeCls = (s: string): string =>
  s === "in_progress" ? "b-active" : s === "done" ? "b-done" : "b-todo";

const SUN = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`;

const MOON = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>`;

const CHV = `<svg class="chv" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`;

const groupBySection = (tasks: TaskNode[]): Map<string, TaskNode[]> => {
  const map = new Map<string, TaskNode[]>();
  for (const t of tasks) {
    const arr = map.get(t.section);
    if (arr) arr.push(t);
    else map.set(t.section, [t]);
  }
  return map;
};

const depsHtml = (deps: string[]): string =>
  deps.length === 0
    ? `<span class="no-dep">&mdash;</span>`
    : deps.map(d => `<span class="dep">${esc(d)}</span>`).join("");

const buildProgress = (todo: number, inProgress: number, done: number, total: number, pct: number): string => {
  const pDone = total > 0 ? (done / total) * 100 : 0;
  const pActive = total > 0 ? (inProgress / total) * 100 : 0;
  return `<div class="prog">
      <div class="prog-bar">
        ${pDone > 0 ? `<div class="prog-seg seg-done" style="width:${pDone}%"></div>` : ""}
        ${pActive > 0 ? `<div class="prog-seg seg-active" style="width:${pActive}%"></div>` : ""}
      </div>
      <div class="prog-meta">
        <div class="prog-legend">
          <span class="leg"><span class="dot" style="background:var(--done-fg)"></span>Done&thinsp;${done}</span>
          <span class="leg"><span class="dot" style="background:var(--active-fg)"></span>Active&thinsp;${inProgress}</span>
          <span class="leg"><span class="dot" style="background:var(--todo-fg)"></span>Todo&thinsp;${todo}</span>
        </div>
        <span class="prog-pct">${pct}%</span>
      </div>
    </div>`;
};

const buildHeader = (project: string, generatedAt: string, todo: number, inProgress: number, done: number, total: number, pct: number): string =>
  `<div class="card hdr">
    <button class="theme-btn" onclick="toggleTheme()" aria-label="Toggle theme">
      <span class="ic-moon">${MOON}</span>
      <span class="ic-sun">${SUN}</span>
    </button>
    <h1>${esc(project)}</h1>
    <p class="sub">Progress Dashboard</p>
    <span class="ts">${esc(generatedAt)}</span>
    ${buildProgress(todo, inProgress, done, total, pct)}
  </div>`;

const buildStats = (total: number, todo: number, inProgress: number, done: number): string =>
  `<div class="metrics">
    <div class="metric"><div class="m-val clr-total">${total}</div><div class="m-lbl">Total</div></div>
    <div class="metric"><div class="m-val clr-todo">${todo}</div><div class="m-lbl">Todo</div></div>
    <div class="metric"><div class="m-val clr-active">${inProgress}</div><div class="m-lbl">In Progress</div></div>
    <div class="metric"><div class="m-val clr-done">${done}</div><div class="m-lbl">Done</div></div>
  </div>`;

const buildTable = (tasks: TaskNode[]): string => {
  if (tasks.length === 0) return "";
  const sections = groupBySection(tasks);
  let rows = "";

  for (const [name, items] of sections) {
    rows += `\n        <tr class="sec"><td colspan="4"><span class="sec-name">${esc(name)}</span><span class="sec-ct">${items.length} task${items.length !== 1 ? "s" : ""}</span></td></tr>`;
    for (const t of items) {
      rows += `
        <tr class="t-row" onclick="toggle(this)">
          <td class="t-id">${esc(t.id)}</td>
          <td><div class="t-name">${CHV}${esc(t.title)}</div></td>
          <td class="t-deps">${depsHtml(t.dependsOn)}</td>
          <td><span class="badge ${badgeCls(t.status)}">${statusText(t.status)}</span></td>
        </tr>
        <tr class="t-detail">
          <td colspan="4"><div class="t-desc">${esc(t.description)}</div></td>
        </tr>`;
    }
  }

  return `<div class="card tasks">
    <div class="tasks-hd">Task Graph</div>
    <div class="tbl">
      <table>
        <thead><tr>
          <th style="width:48px">ID</th>
          <th>Task</th>
          <th style="width:100px">Deps</th>
          <th style="width:110px">Status</th>
        </tr></thead>
        <tbody>${rows}
        </tbody>
      </table>
    </div>
  </div>`;
};

const buildScript = (): string => `<script>
function toggleTheme(){var h=document.documentElement;h.setAttribute("data-theme",h.getAttribute("data-theme")==="dark"?"light":"dark")}
function toggle(r){var d=r.nextElementSibling;if(!d||!d.classList.contains("t-detail"))return;r.classList.toggle("open",d.classList.toggle("show"))}
(function(){if(window.matchMedia&&window.matchMedia("(prefers-color-scheme:dark)").matches)document.documentElement.setAttribute("data-theme","dark")})();
</script>`;

const buildStyles = (): string => `<link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    :root,[data-theme="light"]{
      --bg:#fafaf9;--surface:#fff;--raised:#f5f5f4;
      --border:rgba(28,25,23,.08);--border-s:rgba(28,25,23,.13);
      --text-1:#1c1917;--text-2:#57534e;--text-3:#a8a29e;
      --shadow:0 1px 2px rgba(0,0,0,.03),0 1px 3px rgba(0,0,0,.02);
      --shadow-lg:0 4px 12px rgba(0,0,0,.05),0 1px 3px rgba(0,0,0,.03);
      --todo-fg:#78716c;--todo-bg:rgba(120,113,108,.08);
      --active-fg:#b45309;--active-bg:rgba(180,83,9,.08);
      --done-fg:#059669;--done-bg:rgba(5,150,105,.08);
      --bar-done:#10b981;--bar-active:#f59e0b;--bar-track:#e7e5e4;
    }
    [data-theme="dark"]{
      --bg:#0c0a09;--surface:#1c1917;--raised:#292524;
      --border:rgba(255,255,255,.06);--border-s:rgba(255,255,255,.10);
      --text-1:#fafaf9;--text-2:#a8a29e;--text-3:#78716c;
      --shadow:0 1px 3px rgba(0,0,0,.24);
      --shadow-lg:0 4px 14px rgba(0,0,0,.35);
      --todo-fg:#a8a29e;--todo-bg:rgba(168,162,158,.08);
      --active-fg:#fbbf24;--active-bg:rgba(251,191,36,.10);
      --done-fg:#34d399;--done-bg:rgba(52,211,153,.10);
      --bar-done:#10b981;--bar-active:#f59e0b;--bar-track:#292524;
    }
    :root{
      --font:'Outfit',-apple-system,BlinkMacSystemFont,sans-serif;
      --mono:'JetBrains Mono',ui-monospace,'Cascadia Code',monospace;
      --radius:12px;--radius-sm:6px;
      --ease:cubic-bezier(.16,1,.3,1);
    }
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    body{font-family:var(--font);font-size:.875rem;line-height:1.6;color:var(--text-1);background:var(--bg);-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}

    /* Layout */
    .dash{max-width:880px;margin:0 auto;padding:48px 24px 80px}
    .card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);box-shadow:var(--shadow)}

    /* Header */
    .hdr{padding:28px 28px 24px;position:relative;margin-bottom:16px}
    .hdr h1{font-size:1.625rem;font-weight:700;letter-spacing:-.03em;line-height:1.25;color:var(--text-1);margin:0 0 2px;padding-right:48px;word-break:break-word}
    .sub{font-size:.8125rem;font-weight:500;color:var(--text-2);margin-bottom:4px}
    .ts{font-family:var(--mono);font-size:.6875rem;color:var(--text-3);letter-spacing:.01em}

    /* Theme toggle */
    .theme-btn{position:absolute;top:24px;right:24px;background:transparent;border:1px solid var(--border);border-radius:8px;width:34px;height:34px;cursor:pointer;display:grid;place-items:center;color:var(--text-3);transition:color 150ms,background 150ms,border-color 150ms}
    .theme-btn:hover{color:var(--text-1);border-color:var(--border-s);background:var(--raised)}
    .theme-btn span{display:flex}
    [data-theme="light"] .ic-sun,[data-theme="dark"] .ic-moon{display:none}

    /* Progress */
    .prog{margin-top:24px}
    .prog-bar{height:6px;border-radius:999px;background:var(--bar-track);overflow:hidden;display:flex}
    .prog-seg{height:100%}
    .seg-done{background:var(--bar-done)}
    .seg-active{background:var(--bar-active)}
    .prog-meta{display:flex;align-items:center;justify-content:space-between;margin-top:12px;flex-wrap:wrap;gap:8px}
    .prog-legend{display:flex;gap:16px}
    .leg{display:flex;align-items:center;gap:6px;font-size:.6875rem;color:var(--text-3);font-weight:500}
    .dot{width:6px;height:6px;border-radius:999px;flex-shrink:0}
    .prog-pct{font-family:var(--mono);font-size:.8125rem;font-weight:600;color:var(--text-1)}

    /* Metrics */
    .metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:16px}
    .metric{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:18px 20px;box-shadow:var(--shadow);transition:box-shadow 150ms,transform 150ms,border-color 150ms}
    .metric:hover{box-shadow:var(--shadow-lg);transform:translateY(-1px);border-color:var(--border-s)}
    .m-val{font-family:var(--mono);font-size:1.75rem;font-weight:700;line-height:1;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
    .m-lbl{font-size:.6875rem;font-weight:600;text-transform:uppercase;letter-spacing:.05em;color:var(--text-3);margin-top:6px}
    .clr-total{color:var(--text-1)}.clr-todo{color:var(--todo-fg)}.clr-active{color:var(--active-fg)}.clr-done{color:var(--done-fg)}

    /* Tasks card */
    .tasks{padding:24px 0 0;margin-bottom:0}
    .tasks-hd{font-size:.6875rem;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--text-3);padding:0 28px;margin-bottom:12px}
    .tbl{overflow-x:auto}
    table{width:100%;border-collapse:collapse}
    th{text-align:left;padding:8px 28px;font-size:.6875rem;font-weight:600;text-transform:uppercase;letter-spacing:.05em;color:var(--text-3);background:var(--raised);border-bottom:1px solid var(--border);border-top:1px solid var(--border)}
    td{padding:10px 28px;border-bottom:1px solid var(--border);vertical-align:middle;font-size:.8125rem}

    /* Section rows */
    .sec td{padding:20px 28px 8px;border-bottom:none}
    .sec-name{font-size:.75rem;font-weight:700;color:var(--text-1)}
    .sec-ct{font-size:.6875rem;color:var(--text-3);margin-left:8px;font-weight:500}

    /* Task rows */
    .t-row{cursor:pointer;transition:background 120ms}
    .t-row:hover{background:var(--raised)}
    .t-id{font-family:var(--mono);font-size:.6875rem;color:var(--text-3);white-space:nowrap;width:44px}
    .t-name{display:flex;align-items:center;gap:8px;color:var(--text-1);font-weight:500}
    .chv{flex-shrink:0;color:var(--text-3);transition:transform 150ms}
    .t-row.open .chv{transform:rotate(90deg)}
    .t-deps{white-space:nowrap}

    /* Dependency chips */
    .dep{display:inline-block;padding:1px 6px;border-radius:4px;background:var(--raised);border:1px solid var(--border);font-family:var(--mono);font-size:.625rem;font-weight:500;color:var(--text-2);margin-right:3px}
    .no-dep{color:var(--text-3);font-size:.75rem}

    /* Status badges */
    .badge{display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border-radius:var(--radius-sm);font-size:.6875rem;font-weight:500;white-space:nowrap}
    .badge::before{content:'';width:5px;height:5px;border-radius:999px;flex-shrink:0}
    .b-todo{background:var(--todo-bg);color:var(--todo-fg)}.b-todo::before{background:var(--todo-fg)}
    .b-active{background:var(--active-bg);color:var(--active-fg)}.b-active::before{background:var(--active-fg)}
    .b-done{background:var(--done-bg);color:var(--done-fg)}.b-done::before{background:var(--done-fg)}

    /* Detail row */
    .t-detail{display:none}.t-detail.show{display:table-row}
    .t-detail td{padding:0 28px 14px;border-bottom:1px solid var(--border)}
    .t-desc{font-size:.75rem;color:var(--text-2);padding:8px 12px;background:var(--raised);border-radius:var(--radius-sm);margin-left:22px;line-height:1.55}

    /* Entrance animations */
    @keyframes enter{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
    .dash>*{animation:enter .5s var(--ease) both}
    .dash>:nth-child(1){animation-delay:0s}
    .dash>:nth-child(2){animation-delay:60ms}
    .dash>:nth-child(3){animation-delay:120ms}
    @keyframes reveal{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
    .prog-bar{animation:reveal 1s var(--ease) .4s both}

    /* Responsive */
    @media(max-width:640px){
      .dash{padding:24px 16px 48px}
      .hdr{padding:20px}
      .hdr h1{font-size:1.25rem}
      .metrics{grid-template-columns:repeat(2,1fr);gap:8px}
      .metric{padding:14px 16px}
      .m-val{font-size:1.375rem}
      td,th{padding-left:16px;padding-right:16px}
      .tasks-hd{padding:0 16px}
      .sec td{padding-left:16px;padding-right:16px}
    }
    @media(max-width:400px){.metrics{grid-template-columns:1fr}}
  </style>`;

export const buildDashboardHtml = (taskGraph: TaskGraph): string => {
  const total = taskGraph.tasks.length;
  const done = taskGraph.tasks.filter(t => t.status === "done").length;
  const inProgress = taskGraph.tasks.filter(t => t.status === "in_progress").length;
  const todo = total - done - inProgress;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return `<!doctype html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(taskGraph.project)} &mdash; Spec to Ship</title>
  ${buildStyles()}
</head>
<body>
  <div class="dash">
    ${buildHeader(taskGraph.project, taskGraph.generatedAt, todo, inProgress, done, total, pct)}
    ${buildStats(total, todo, inProgress, done)}
    ${buildTable(taskGraph.tasks)}
  </div>
  ${buildScript()}
</body>
</html>`;
};
