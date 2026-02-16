import type { TaskGraph, TaskNode } from "./types.js";

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const statusLabel = (status: string): string => {
  if (status === "in_progress") return "In Progress";
  if (status === "done") return "Done";
  return "Todo";
};

const buildCssTokens = (): string => `<style>
  :root, [data-theme="light"] {
    --color-primary: #475569;
    --color-on-primary: #ffffff;
    --color-primary-container: #e2e8f0;
    --color-surface: #ffffff;
    --color-on-surface: #0f172a;
    --color-surface-variant: #f8fafc;
    --color-on-surface-variant: #475569;
    --color-surface-container: #f1f5f9;
    --color-background: #f8fafc;
    --color-on-background: #0f172a;
    --color-outline: #cbd5e1;
    --color-outline-variant: #e2e8f0;
    --color-status-todo: #64748b;
    --color-status-todo-bg: #f1f5f9;
    --color-status-progress: #b45309;
    --color-status-progress-bg: #fef3c7;
    --color-status-done: #15803d;
    --color-status-done-bg: #dcfce7;
    --color-bar-done: #22c55e;
    --color-bar-progress: #eab308;
    --color-bar-todo: #cbd5e1;
    --color-stat-total: #475569;
    --color-stat-total-bg: #f1f5f9;
  }

  [data-theme="dark"] {
    --color-primary: #94a3b8;
    --color-on-primary: #0f172a;
    --color-primary-container: #334155;
    --color-surface: #1e293b;
    --color-on-surface: #e2e8f0;
    --color-surface-variant: #0f172a;
    --color-on-surface-variant: #94a3b8;
    --color-surface-container: #334155;
    --color-background: #0f172a;
    --color-on-background: #e2e8f0;
    --color-outline: #475569;
    --color-outline-variant: #334155;
    --color-status-todo: #94a3b8;
    --color-status-todo-bg: #334155;
    --color-status-progress: #fbbf24;
    --color-status-progress-bg: #451a03;
    --color-status-done: #4ade80;
    --color-status-done-bg: #14532d;
    --color-bar-done: #22c55e;
    --color-bar-progress: #eab308;
    --color-bar-todo: #475569;
    --color-stat-total: #94a3b8;
    --color-stat-total-bg: #334155;
  }

  :root {
    --font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
    --font-mono: "SF Mono", ui-monospace, "Cascadia Code", "Fira Code", Consolas, monospace;
    --text-xs: 0.75rem;
    --text-sm: 0.875rem;
    --text-base: 1rem;
    --text-lg: 1.125rem;
    --text-xl: 1.25rem;
    --text-2xl: 1.5rem;
    --text-3xl: 1.875rem;
    --spacing-xs: 4px;
    --spacing-sm: 8px;
    --spacing-md: 16px;
    --spacing-lg: 24px;
    --spacing-xl: 32px;
    --spacing-2xl: 48px;
    --radius-sm: 6px;
    --radius-md: 8px;
    --radius-lg: 12px;
    --radius-xl: 16px;
    --radius-full: 9999px;
    --shadow-sm: 0 1px 2px rgba(0,0,0,0.04);
    --shadow-md: 0 2px 8px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04);
    --shadow-lg: 0 8px 24px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04);
    --transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
    --transition-base: 200ms cubic-bezier(0.4, 0, 0.2, 1);
  }

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: var(--font-sans);
    font-size: var(--text-base);
    line-height: 1.6;
    background: var(--color-background);
    color: var(--color-on-background);
    -webkit-font-smoothing: antialiased;
  }

  .dashboard {
    max-width: 960px;
    margin: 0 auto;
    padding: var(--spacing-xl) var(--spacing-lg);
  }

  .card {
    background: var(--color-surface);
    border: 1px solid var(--color-outline-variant);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-md);
    padding: var(--spacing-lg);
    margin-bottom: var(--spacing-lg);
  }

  /* --- Header --- */
  .header-card { position: relative; }

  .header-card h1 {
    font-size: var(--text-2xl);
    font-weight: 700;
    color: var(--color-on-surface);
    letter-spacing: -0.02em;
    margin-bottom: var(--spacing-xs);
    padding-right: 48px;
    word-break: break-word;
  }

  .header-meta {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    margin-bottom: var(--spacing-lg);
  }

  .eyebrow {
    font-size: var(--text-xs);
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--color-on-surface-variant);
  }

  .timestamp {
    font-size: var(--text-sm);
    color: var(--color-on-surface-variant);
    font-family: var(--font-mono);
  }

  .completion-text {
    font-size: var(--text-lg);
    font-weight: 700;
    color: var(--color-on-surface);
    margin-top: var(--spacing-md);
  }

  /* --- Theme toggle --- */
  .theme-toggle {
    position: absolute;
    top: var(--spacing-lg);
    right: var(--spacing-lg);
    background: var(--color-surface-container);
    border: 1px solid var(--color-outline);
    border-radius: var(--radius-full);
    width: 36px;
    height: 36px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: var(--text-lg);
    color: var(--color-on-surface-variant);
    transition: background var(--transition-fast), transform var(--transition-fast);
  }
  .theme-toggle:hover {
    background: var(--color-primary-container);
    transform: scale(1.08);
  }
  [data-theme="light"] .icon-light,
  [data-theme="dark"] .icon-dark { display: none; }

  /* --- Progress bar --- */
  .progress-bar {
    display: flex;
    height: 10px;
    border-radius: var(--radius-full);
    overflow: hidden;
    background: var(--color-outline-variant);
  }

  .progress-segment {
    height: 100%;
    transition: width var(--transition-base);
  }
  .seg-done { background: var(--color-bar-done); }
  .seg-progress { background: var(--color-bar-progress); }
  .seg-todo { background: var(--color-bar-todo); }

  .progress-legend {
    display: flex;
    gap: var(--spacing-lg);
    margin-top: var(--spacing-sm);
    flex-wrap: wrap;
  }
  .legend-item {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: var(--text-xs);
    color: var(--color-on-surface-variant);
  }
  .legend-dot {
    width: 8px;
    height: 8px;
    border-radius: var(--radius-full);
    flex-shrink: 0;
  }

  /* --- Stat cards --- */
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: var(--spacing-md);
    margin-bottom: var(--spacing-lg);
  }

  .stat-card {
    background: var(--color-surface);
    border: 1px solid var(--color-outline-variant);
    border-radius: var(--radius-lg);
    padding: var(--spacing-md) var(--spacing-lg);
    box-shadow: var(--shadow-sm);
    border-left: 3px solid var(--color-outline);
    transition: box-shadow var(--transition-fast), transform var(--transition-fast);
  }
  .stat-card:hover {
    box-shadow: var(--shadow-md);
    transform: translateY(-1px);
  }
  .stat-card .stat-label {
    font-size: var(--text-xs);
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--color-on-surface-variant);
    margin-bottom: var(--spacing-xs);
  }
  .stat-card .stat-value {
    font-size: var(--text-3xl);
    font-weight: 700;
    font-family: var(--font-mono);
    line-height: 1.2;
  }

  .stat-total { border-left-color: var(--color-stat-total); }
  .stat-total .stat-value { color: var(--color-stat-total); }
  .stat-todo { border-left-color: var(--color-status-todo); }
  .stat-todo .stat-value { color: var(--color-status-todo); }
  .stat-in-progress { border-left-color: var(--color-status-progress); }
  .stat-in-progress .stat-value { color: var(--color-status-progress); }
  .stat-done { border-left-color: var(--color-status-done); }
  .stat-done .stat-value { color: var(--color-status-done); }

  /* --- Task table --- */
  .table-wrapper { overflow-x: auto; -webkit-overflow-scrolling: touch; }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--text-sm);
  }

  th {
    text-align: left;
    padding: var(--spacing-sm) var(--spacing-md);
    font-size: var(--text-xs);
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--color-on-surface-variant);
    background: var(--color-surface-variant);
    border-bottom: 1px solid var(--color-outline);
  }
  th:first-child { border-radius: var(--radius-md) 0 0 0; }
  th:last-child { border-radius: 0 var(--radius-md) 0 0; }

  td {
    padding: var(--spacing-sm) var(--spacing-md);
    border-bottom: 1px solid var(--color-outline-variant);
    vertical-align: middle;
  }

  .section-row td {
    padding: var(--spacing-md) var(--spacing-md) var(--spacing-sm);
    border-bottom: none;
    background: transparent;
  }
  .section-label {
    font-size: var(--text-sm);
    font-weight: 700;
    color: var(--color-on-surface);
  }
  .section-count {
    font-size: var(--text-xs);
    color: var(--color-on-surface-variant);
    margin-left: var(--spacing-sm);
  }

  .task-row {
    cursor: pointer;
    transition: background var(--transition-fast);
  }
  .task-row:hover { background: var(--color-surface-variant); }

  .task-id {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    font-weight: 500;
    color: var(--color-on-surface-variant);
    white-space: nowrap;
  }

  .task-title-cell {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
  }
  .expand-icon {
    font-size: 10px;
    color: var(--color-on-surface-variant);
    transition: transform var(--transition-fast);
    flex-shrink: 0;
    width: 12px;
    text-align: center;
    user-select: none;
  }
  .task-row.expanded .expand-icon { transform: rotate(90deg); }

  .task-detail { display: none; }
  .task-detail.show { display: table-row; }
  .task-detail td {
    padding: 0 var(--spacing-md) var(--spacing-md);
    border-bottom: 1px solid var(--color-outline-variant);
  }
  .task-description {
    font-size: var(--text-sm);
    color: var(--color-on-surface-variant);
    line-height: 1.5;
    border-left: 3px solid var(--color-outline-variant);
    padding: var(--spacing-sm) var(--spacing-md);
    margin-left: 28px;
    background: var(--color-surface-variant);
    border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  }

  /* --- Status badges --- */
  .status-badge {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-xs);
    padding: 3px 10px;
    border-radius: var(--radius-full);
    font-size: var(--text-xs);
    font-weight: 600;
    letter-spacing: 0.02em;
    white-space: nowrap;
  }
  .badge-todo {
    background: var(--color-status-todo-bg);
    color: var(--color-status-todo);
  }
  .badge-in_progress {
    background: var(--color-status-progress-bg);
    color: var(--color-status-progress);
  }
  .badge-done {
    background: var(--color-status-done-bg);
    color: var(--color-status-done);
  }

  /* --- Dependency chips --- */
  .dep-chip {
    display: inline-block;
    padding: 2px 8px;
    border-radius: var(--radius-sm);
    background: var(--color-surface-container);
    color: var(--color-on-surface-variant);
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    font-weight: 500;
    margin-right: 4px;
    border: 1px solid var(--color-outline-variant);
  }
  .no-deps {
    color: var(--color-outline);
    font-size: var(--text-sm);
  }

  /* --- Responsive --- */
  @media (max-width: 640px) {
    .dashboard { padding: var(--spacing-md) var(--spacing-sm); }
    .card { padding: var(--spacing-md); }
    .stats-grid { grid-template-columns: repeat(2, 1fr); }
    .header-card h1 { font-size: var(--text-xl); }
    .progress-legend { gap: var(--spacing-md); }
    table { font-size: var(--text-xs); }
    th, td { padding: var(--spacing-xs) var(--spacing-sm); }
  }
  @media (max-width: 400px) {
    .stats-grid { grid-template-columns: 1fr; }
  }
</style>`;

const buildProgressBar = (todo: number, inProgress: number, done: number, total: number): string => {
  const pctDone = total > 0 ? (done / total) * 100 : 0;
  const pctProgress = total > 0 ? (inProgress / total) * 100 : 0;
  const pctTodo = total > 0 ? (todo / total) * 100 : 0;

  return `<div class="progress-bar">
      <div class="progress-segment seg-done" style="width:${pctDone}%"></div>
      <div class="progress-segment seg-progress" style="width:${pctProgress}%"></div>
      <div class="progress-segment seg-todo" style="width:${pctTodo}%"></div>
    </div>
    <div class="progress-legend">
      <span class="legend-item"><span class="legend-dot" style="background:var(--color-bar-done)"></span> Done (${done})</span>
      <span class="legend-item"><span class="legend-dot" style="background:var(--color-bar-progress)"></span> In Progress (${inProgress})</span>
      <span class="legend-item"><span class="legend-dot" style="background:var(--color-bar-todo)"></span> Todo (${todo})</span>
    </div>`;
};

const buildHeaderSection = (project: string, generatedAt: string, completion: number, todo: number, inProgress: number, done: number, total: number): string =>
  `<div class="card header-card">
    <button class="theme-toggle" onclick="toggleTheme()" aria-label="Toggle theme">
      <span class="icon-dark">&#9728;&#65039;</span>
      <span class="icon-light">&#9789;</span>
    </button>
    <h1>${escapeHtml(project)} &mdash; Progress Dashboard</h1>
    <div class="header-meta">
      <span class="eyebrow">Generated</span>
      <span class="timestamp">${escapeHtml(generatedAt)}</span>
    </div>
    ${buildProgressBar(todo, inProgress, done, total)}
    <p class="completion-text">${completion}% complete</p>
  </div>`;

const buildStatCards = (total: number, todo: number, inProgress: number, done: number): string =>
  `<div class="stats-grid">
    <div class="stat-card stat-total">
      <div class="stat-label">Total Tasks</div>
      <div class="stat-value">${total}</div>
    </div>
    <div class="stat-card stat-todo">
      <div class="stat-label">Todo</div>
      <div class="stat-value">${todo}</div>
    </div>
    <div class="stat-card stat-in-progress">
      <div class="stat-label">In Progress</div>
      <div class="stat-value">${inProgress}</div>
    </div>
    <div class="stat-card stat-done">
      <div class="stat-label">Done</div>
      <div class="stat-value">${done}</div>
    </div>
  </div>`;

const groupBySection = (tasks: TaskNode[]): Map<string, TaskNode[]> => {
  const groups = new Map<string, TaskNode[]>();
  for (const task of tasks) {
    const existing = groups.get(task.section);
    if (existing) {
      existing.push(task);
    } else {
      groups.set(task.section, [task]);
    }
  }
  return groups;
};

const buildDepsHtml = (deps: string[]): string => {
  if (deps.length === 0) return `<span class="no-deps">&mdash;</span>`;
  return deps.map((d) => `<span class="dep-chip">${escapeHtml(d)}</span>`).join("");
};

const buildTaskTable = (tasks: TaskNode[]): string => {
  if (tasks.length === 0) return "";

  const sections = groupBySection(tasks);
  let rowsHtml = "";

  for (const [section, sectionTasks] of sections) {
    rowsHtml += `
        <tr class="section-row">
          <td colspan="4"><span class="section-label">${escapeHtml(section)}</span><span class="section-count">${sectionTasks.length} task${sectionTasks.length !== 1 ? "s" : ""}</span></td>
        </tr>`;

    for (const task of sectionTasks) {
      const badgeClass = `badge-${task.status}`;
      rowsHtml += `
        <tr class="task-row" onclick="toggleDetail(this)">
          <td class="task-id">${escapeHtml(task.id)}</td>
          <td><div class="task-title-cell"><span class="expand-icon">&#9654;</span>${escapeHtml(task.title)}</div></td>
          <td>${buildDepsHtml(task.dependsOn)}</td>
          <td><span class="status-badge ${badgeClass}">${statusLabel(task.status)}</span></td>
        </tr>
        <tr class="task-detail">
          <td colspan="4"><div class="task-description">${escapeHtml(task.description)}</div></td>
        </tr>`;
    }
  }

  return `<div class="card">
    <h2 style="font-size:var(--text-xl);font-weight:700;margin-bottom:var(--spacing-md);color:var(--color-on-surface)">Task Graph</h2>
    <div class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th style="width:60px">ID</th>
            <th>Task</th>
            <th style="width:120px">Depends On</th>
            <th style="width:110px">Status</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}
        </tbody>
      </table>
    </div>
  </div>`;
};

const buildScript = (): string => `<script>
  function toggleTheme() {
    var el = document.documentElement;
    el.setAttribute('data-theme', el.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  }
  function toggleDetail(row) {
    var detail = row.nextElementSibling;
    if (!detail || !detail.classList.contains('task-detail')) return;
    var open = detail.classList.toggle('show');
    row.classList.toggle('expanded', open);
  }
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
</script>`;

export const buildDashboardHtml = (taskGraph: TaskGraph): string => {
  const total = taskGraph.tasks.length;
  const done = taskGraph.tasks.filter((t) => t.status === "done").length;
  const inProgress = taskGraph.tasks.filter((t) => t.status === "in_progress").length;
  const todo = total - done - inProgress;
  const completion = total > 0 ? Math.round((done / total) * 100) : 0;

  return `<!doctype html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(taskGraph.project)} - Spec to Ship Dashboard</title>
  ${buildCssTokens()}
</head>
<body>
  <div class="dashboard">
    ${buildHeaderSection(taskGraph.project, taskGraph.generatedAt, completion, todo, inProgress, done, total)}
    ${buildStatCards(total, todo, inProgress, done)}
    ${buildTaskTable(taskGraph.tasks)}
  </div>
  ${buildScript()}
</body>
</html>`;
};
