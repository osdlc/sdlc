// The shell of the SDF mockup: the in-memory store, the router, the titlebar, the nav, the spec
// notes drawer and the command log. Screens live in views-*.js and register with `view()`.
// Buttons carry `data-act="<name>"`; the handler is `ACTS[name]`, and the page redraws after it.

const clone = (x) => JSON.parse(JSON.stringify(x))
const NOTES_KEY = 'sdf-mockup-notes'

const S = {
  projects: clone(PROJECTS),
  records: clone(RECORDS),
  problems: clone(PROBLEMS),
  agents: clone(AGENTS),
  doors: clone(DOORS),
  doorLog: clone(DOOR_LOG),
  tasks: clone(TASKS),
  milestones: clone(MILESTONES),
  notesDocs: clone(NOTES),
  prs: clone(PRS),
  leases: clone(LEASES),
  worktrees: clone(WORKTREES),
  sessions: clone(SESSIONS),
  skills: clone(SKILLS),
  actions: clone(ACTIONS),
  actionLog: [],
  runs: clone(RUNS),
  focus: 'p-trailhead',
  scope: ['p-trailhead'],
  filter: 'all',
  notesOpen: false,
  menu: false,
  cmds: [],
  cmdOpen: false,
  ui: {},
  // Spec notes are the one thing kept across reloads, in localStorage, so a review is not lost.
  userNotes: JSON.parse(localStorage.getItem(NOTES_KEY) || '{}'),
}

// ---- Small helpers ----

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const kindDef = (id) => KINDS.find((k) => k.id === id)
const project = (id) => S.projects.find((p) => p.id === id)
const focused = () => project(S.focus)
const rec = (id) => S.records.find((r) => r.id === id)
const inScope = (r) => S.scope.includes(r.project)
const scoped = (kind) => S.records.filter((r) => inScope(r) && (!kind || r.kind === kind))
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const fileOf = (r) => `${project(r.project)?.entities || 'sdlc/entities'}/${kindDef(r.kind).folder}/${r.id}-${slug(r.title)}.md`
const mintId = (prefix) => {
  const a = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  let id
  do id = prefix + '-' + Array.from({ length: 4 }, () => a[Math.floor(Math.random() * 36)]).join('')
  while (rec(id))
  return id
}
const now = () => {
  const d = new Date()
  return `${TODAY} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const phaseBadge = (p) => `<span class="phase ph-${p}" title="${esc(PHASES[p].title)}">${PHASES[p].label}</span>`
const kindTag = (k) => `<span class="kind" style="color:var(--k-${k})">${esc(kindDef(k)?.name || k)}</span>`
const kindDot = (k) => `<span class="dot" style="background:var(--k-${k})"></span>`
const idLink = (id) => {
  const r = rec(id)
  if (r) return `<a href="#/record/${id}" title="${esc(r.title)}"><code>${id}</code></a>`
  if (S.tasks.some((t) => t.id === id)) return `<a href="#/task/${id}"><code>${id}</code></a>`
  if (S.milestones.some((m) => m.id === id)) return `<a href="#/milestone/${id}"><code>${id}</code></a>`
  return `<code class="muted" title="Does not resolve">${esc(id)}</code>`
}
const stateChip = (s) => {
  const cls = /done|shipped|active|published|accepted|merged|CLEAN/.test(s)
    ? 'ok'
    : /draft|proposed|planned|needs|NEEDS/.test(s)
      ? 'warn'
      : /FAIL|dropped|retired|deprecated|superseded/.test(s)
        ? 'err'
        : 'accent'
  return `<span class="chip ${cls}">${esc(s)}</span>`
}
const reviewChip = (r) => (r.review ? `<span class="chip warn" title="need_human_review: true">needs review</span>` : '')
const projChip = (id) => (S.scope.length > 1 ? `<span class="chip">${esc(project(id)?.name)}</span>` : '')

function toast(msg) {
  const t = document.getElementById('toast')
  t.textContent = msg
  t.classList.add('show')
  clearTimeout(toast.timer)
  toast.timer = setTimeout(() => t.classList.remove('show'), 2200)
}

// Every write goes through here, with the sdlc command it stands for, so the log shows what the
// app would call.
function cmd(command, result) {
  S.cmds.unshift({ at: now(), command, result })
  toast(result || command)
}

function modal(html) {
  document.getElementById('modal').innerHTML = html ? `<div class="modal-bg" data-act="close-modal"><div class="modal">${html}</div></div>` : ''
}

// ---- Views and actions ----

const VIEWS = {}
const ACTS = {}
// A view: name, a route pattern such as 'record/:id', the spec key, and a render function that
// returns HTML. `after(main, params)` binds anything that data-act cannot.
function view(name, pattern, key, render, after) {
  VIEWS[name] = { pattern: pattern.split('/'), key, render, after }
}

function route() {
  const parts = (location.hash.replace(/^#\/?/, '') || '').split('/').filter(Boolean)
  for (const [name, v] of Object.entries(VIEWS)) {
    if (v.pattern.length !== parts.length && !(v.pattern[0] === '' && parts.length === 0)) continue
    const params = {}
    const ok = v.pattern.every((p, i) => (p.startsWith(':') ? ((params[p.slice(1)] = decodeURIComponent(parts[i])), true) : p === (parts[i] || '')))
    if (ok) return { name, v, params }
  }
  return { name: 'missing', v: { key: 'home', render: () => `<div class="empty">No screen at ${esc(location.hash)}</div>` }, params: {} }
}

// ---- The nav ----

const NAV = () => [
  { group: 'Project', items: [['', 'Home', 'home'], ['projects', 'Projects', 'projects'], ['setup', 'Setup', 'setup']] },
  {
    group: 'Model',
    items: [
      ...KINDS.map((k) => [`model/${k.id}`, k.plural, 'model', k.id]),
      ['graph', 'Graph', 'graph'],
      ['kinds', 'Kinds', 'kinds'],
    ],
  },
  { group: 'Keep it right', items: [['review', 'Review', 'review'], ['check', 'Check', 'check']] },
  { group: 'Connect', items: [['doors', 'Doors', 'doors'], ['agents', 'Coding agents', 'agents']] },
  { group: 'Planning', items: [['tasks', 'Tasks', 'tasks'], ['milestones', 'Milestones', 'milestones'], ['roadmap', 'Roadmap', 'roadmap'], ['notes', 'Notes', 'notes']] },
  { group: 'Work', items: [['work', 'Active work', 'work'], ['dispatch', 'Dispatch', 'dispatch']] },
  { group: 'Agents', items: [['sessions', 'Sessions', 'sessions'], ['skills', 'Skills', 'skills'], ['control', 'Control', 'control'], ['activity', 'Activity', 'activity']] },
  { group: 'Structure', items: [['workspace', 'Repos and roots', 'workspace'], ['modules', 'Module graph', 'modules'], ['code', 'Code graph', 'code']] },
  { group: 'This mockup', items: [['spec', 'Spec', 'spec'], ['settings', 'Settings', 'settings']] },
]

const navItems = () => NAV().flatMap((g) => g.items.filter(([, , key]) => S.filter === 'all' || SPEC[key].phase === 'core'))

function navCount(key, kind) {
  if (key === 'model') return scoped(kind).length
  if (key === 'review') return scoped().filter((r) => r.review).length || ''
  if (key === 'check') return problems().filter((p) => S.scope.includes(p.project)).length || ''
  return ''
}

function drawNav(current) {
  const hash = location.hash.replace(/^#\/?/, '')
  document.getElementById('nav').innerHTML = NAV()
    .map((g) => {
      const items = g.items.filter(([, , key]) => S.filter === 'all' || SPEC[key].phase === 'core')
      if (!items.length) return ''
      return `<div class="group">${g.group}</div>${items
        .map(([path, label, key, kind]) => {
          const on = hash === path || (path && hash.startsWith(path + '/')) || (kind && current.params.id && rec(current.params.id)?.kind === kind)
          const dot = kind ? kindDot(kind) : `<span class="dot ph-${SPEC[key].phase}" title="${PHASES[SPEC[key].phase].title}"></span>`
          return `<a href="#/${path}" class="${on ? 'on' : ''}">${dot}${label}<span class="count">${navCount(key, kind)}</span></a>`
        })
        .join('')}`
    })
    .join('')
}

// ---- Titlebar: project switcher, scope, filter ----

function drawSwitcher() {
  const f = focused()
  const list = S.projects
    .map(
      (p) => `<div class="row">
        <button class="item" data-act="focus" data-id="${p.id}" style="flex:1">
          <span class="dot" style="background:${p.adopted ? 'var(--ok)' : 'var(--warn)'}"></span>
          <span><b>${esc(p.name)}</b><br><span class="muted small mono">${esc(p.path)}</span></span>
        </button>
        <label class="small muted" title="Show this project's records in lists"><input type="checkbox" data-act="scope" data-id="${p.id}" ${S.scope.includes(p.id) ? 'checked' : ''}/> in scope</label>
      </div>`,
    )
    .join('')
  document.getElementById('switcher').innerHTML = `
    <button data-act="menu" title="Switch project"><span class="dot" style="background:${f.adopted ? 'var(--ok)' : 'var(--warn)'}"></span><b>${esc(f.name)}</b><span class="muted" style="margin-left:auto">▾</span></button>
    ${S.menu ? `<div class="menu">${list}<hr><a class="item" href="#/projects">Register a checkout…</a></div>` : ''}`
  document.getElementById('scope').innerHTML =
    S.scope.length > 1 ? `<span class="chip accent" title="Lists read every project in scope">scope: ${S.scope.length} projects</span>` : ''
  document.querySelectorAll('#phase-filter button').forEach((b) => b.classList.toggle('on', b.dataset.f === S.filter))
  document.getElementById('goto-list').innerHTML = [
    ...scoped().map((r) => `<option value="${r.id}">${esc(r.title)}</option>`),
    ...S.tasks.map((t) => `<option value="${t.id}">${esc(t.title)}</option>`),
  ].join('')
}

function drawBand() {
  const f = focused()
  const band = document.getElementById('band')
  if (!f.adopted) {
    band.className = 'band prompt'
    band.innerHTML = `<b>${esc(f.name)}</b> is registered but not set up: it has no <code>sdlc/sdlc.yaml</code>. <a class="btn sm primary" href="#/setup">Set it up</a>`
    return
  }
  const review = S.records.filter((r) => r.project === f.id && r.review).length
  const probs = problems().filter((p) => p.project === f.id).length
  band.className = 'band'
  band.innerHTML = `<b>${esc(f.name)}</b><span class="mono muted">${esc(f.path)}</span><span class="muted">on ${esc(f.branch)}</span>
    <span class="spacer"></span>
    ${review ? `<a href="#/review" class="chip warn">${review} to review</a>` : ''}
    ${probs ? `<a href="#/check" class="chip err">${probs} problems</a>` : '<span class="chip ok">no problems</span>'}
    <span class="chip ${S.doors.mcp.running ? 'ok' : ''}">MCP ${S.doors.mcp.running ? 'on' : 'off'}</span>
    <span class="chip ${S.doors.http.running ? 'ok' : ''}">HTTP ${S.doors.http.running ? 'on' : 'off'}</span>`
}

// ---- Spec notes drawer and command log ----

function drawNotes(key) {
  const el = document.getElementById('notes')
  el.hidden = !S.notesOpen
  if (!S.notesOpen) return
  const s = SPEC[key]
  el.innerHTML = `<div class="row"><h2 style="margin:0">Spec: ${esc(key)}</h2><span class="spacer"></span>${phaseBadge(s.phase)}</div>
    <dl>
      <dt>What it is for</dt><dd>${esc(s.purpose)}</dd>
      <dt>Data from</dt><dd><code>${esc(s.source)}</code></dd>
      <dt>Open questions</dt><dd>${s.questions.length ? `<ul>${s.questions.map((q) => `<li>${esc(q)}</li>`).join('')}</ul>` : '<span class="muted">None yet</span>'}</dd>
    </dl>
    <dt class="small muted" style="font-weight:600;text-transform:uppercase">Your notes</dt>
    <textarea id="user-note" data-key="${key}" placeholder="What this screen should do, what is wrong, what is missing. Kept in this browser.">${esc(S.userNotes[key] || '')}</textarea>
    <p class="small muted">All notes are on the <a href="#/spec">Spec</a> page, with a copy button.</p>`
  el.querySelector('#user-note').addEventListener('input', (e) => {
    S.userNotes[key] = e.target.value
    localStorage.setItem(NOTES_KEY, JSON.stringify(S.userNotes))
  })
}

function drawCmdlog() {
  const last = S.cmds[0]
  document.getElementById('cmdlog').innerHTML = `
    <div class="cmdbar" data-act="cmdlog"><b>${S.cmdOpen ? '▾' : '▸'} would run (${S.cmds.length})</b>
      ${last ? `<span class="c">$ ${esc(last.command)}</span><span>${esc(last.result || '')}</span>` : '<span>Nothing yet. Every change in the page is logged here as the sdlc command it stands for.</span>'}</div>
    ${S.cmdOpen && S.cmds.length ? `<ol>${S.cmds.map((c) => `<li><span class="muted">${c.at}</span> <span class="c">$ ${esc(c.command)}</span>  ${esc(c.result || '')}</li>`).join('')}</ol>` : ''}`
}

// ---- Render ----

let current = null
function render() {
  current = route()
  const key = current.v.key
  drawSwitcher()
  drawBand()
  drawNav(current)
  drawNotes(key)
  drawCmdlog()
  const main = document.getElementById('main')
  main.innerHTML = current.v.render(current.params)
  current.v.after?.(main, current.params)
}

function header(title, key, extra = '', crumbs = '') {
  return `${crumbs ? `<div class="crumbs">${crumbs}</div>` : ''}<div class="head"><h1>${title}</h1>${phaseBadge(SPEC[key].phase)}<span class="spacer"></span>${extra}</div>`
}

// ---- Shared actions ----

Object.assign(ACTS, {
  menu: () => (S.menu = !S.menu),
  focus: (el) => {
    S.focus = el.dataset.id
    if (!S.scope.includes(S.focus)) S.scope = [S.focus]
    S.menu = false
  },
  scope: (el) => {
    const id = el.dataset.id
    S.scope = S.scope.includes(id) ? S.scope.filter((x) => x !== id) : [...S.scope, id]
    if (!S.scope.length) S.scope = [S.focus]
  },
  cmdlog: () => (S.cmdOpen = !S.cmdOpen),
  // The backdrop carries close-modal too, so a click inside the dialog that hits no button is ignored.
  'close-modal': (el, e) => (el.classList.contains('modal-bg') && e.target !== el ? false : modal('')),
})

function start() {
  const theme = localStorage.getItem('sdf-mockup-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  document.documentElement.dataset.theme = theme

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]')
    if (!el) {
      if (S.menu && !e.target.closest('.switcher')) (S.menu = false), render()
      return
    }
    if (el.tagName === 'FORM') return
    // A link inside a clickable row wins over the row.
    const a = e.target.closest('a')
    if (a && a !== el && el.contains(a)) return
    const fn = ACTS[el.dataset.act]
    if (!fn) return
    if (el.tagName !== 'INPUT' && el.tagName !== 'A') e.preventDefault()
    if (fn(el, e) !== false) render()
  })
  document.addEventListener('submit', (e) => {
    const fn = ACTS[e.target.dataset.act]
    if (!fn) return
    e.preventDefault()
    if (fn(e.target, e) !== false) render()
  })
  document.getElementById('phase-filter').addEventListener('click', (e) => {
    if (!e.target.dataset.f) return
    S.filter = e.target.dataset.f
    render()
  })
  document.getElementById('notes-btn').onclick = () => ((S.notesOpen = !S.notesOpen), render())
  document.getElementById('theme-btn').onclick = toggleTheme
  const go = document.getElementById('goto')
  go.addEventListener('change', () => {
    const id = go.value.trim().toUpperCase()
    go.value = ''
    go.blur()
    if (rec(id)) location.hash = `#/record/${id}`
    else if (S.tasks.some((t) => t.id === id)) location.hash = `#/task/${id}`
    else toast(`No record ${id}`)
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return modal(''), (S.menu = false), render()
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey) return
    if (e.key === '/') e.preventDefault(), go.focus()
    else if (e.key === 'n') (S.notesOpen = !S.notesOpen), render()
    else if (e.key === 't') toggleTheme()
    else if (e.key === 'f') (S.filter = S.filter === 'all' ? 'core' : 'all'), render()
    else if (e.key === '[' || e.key === ']') {
      const items = navItems()
      const hash = location.hash.replace(/^#\/?/, '')
      const i = Math.max(0, items.findIndex(([p]) => p === hash))
      const next = items[(i + (e.key === ']' ? 1 : items.length - 1)) % items.length]
      location.hash = '#/' + next[0]
    }
  })
  addEventListener('hashchange', () => {
    S.menu = false
    render()
    document.getElementById('main').scrollTop = 0
  })
  render()
}

function toggleTheme() {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = t
  localStorage.setItem('sdf-mockup-theme', t)
  render()
}
