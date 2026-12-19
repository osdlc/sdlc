// Screens that stay in Ontological, the wrapper: planning, work, dispatch and agents. They exist in
// SDF today in some form; the source of each is in its SPEC entry.

const taskCols = [
  ['Planning', (s) => s.startsWith('planning/')],
  ['Ready', (s) => s === 'open/ready'],
  ['In progress', (s) => s.startsWith('in-progress')],
  ['Done', (s) => s.startsWith('closed/')],
]
const task = (id) => S.tasks.find((t) => t.id === id)
const ms = (id) => S.milestones.find((m) => m.id === id)
const msProgress = (m) => {
  const ts = S.tasks.filter((t) => t.milestone === m.id)
  const done = ts.filter((t) => t.state.startsWith('closed/')).length
  return { ts, done, pct: ts.length ? Math.round((done / ts.length) * 100) : 0 }
}
const verdictChip = (v) => `<span class="chip ${v === 'CLEAN' || v === 'MERGED' ? 'ok' : v === 'NEEDS-RESPONSE' ? 'warn' : 'err'}">${v}</span>`
const ontoNote = () => (S.focus !== 'p-trailhead' ? `<div class="callout" style="margin-bottom:12px">The example data for this screen is for <b>trailhead</b>.</div>` : '')

// ---- Tasks ----

view('tasks', 'tasks', 'tasks', () => {
  const mode = S.ui.taskMode || 'board'
  const seg = `<span class="seg"><button class="${mode === 'board' ? 'on' : ''}" data-act="tmode" data-m="board">Board</button><button class="${mode === 'list' ? 'on' : ''}" data-act="tmode" data-m="list">List</button></span>`
  const card = (t) => `<div class="card" data-act="open-task" data-id="${t.id}"><div class="row small"><code>${t.id}</code><span class="spacer"></span>${t.agent ? `<span class="chip">${t.agent}</span>` : ''}</div><div>${esc(t.title)}</div><div class="small muted">${t.milestone || 'no milestone'} · ${t.impact} impact</div></div>`
  const body =
    mode === 'board'
      ? `<div class="board">${taskCols.map(([name, test]) => `<div class="col"><b>${name}</b> <span class="muted small">${S.tasks.filter((t) => test(t.state)).length}</span>${S.tasks.filter((t) => test(t.state)).map(card).join('')}</div>`).join('')}</div>`
      : `<table><thead><tr><th>Id</th><th>Title</th><th>State</th><th>Milestone</th><th>Capability</th><th>Depends on</th><th>PR</th></tr></thead><tbody>${S.tasks
          .map((t) => `<tr class="click" data-act="open-task" data-id="${t.id}"><td><code>${t.id}</code></td><td>${esc(t.title)}</td><td>${stateChip(t.state)}</td><td>${t.milestone ? idLink(t.milestone) : ''}</td><td>${t.capability ? idLink(t.capability) : ''}</td><td>${t.depends.map(idLink).join(' ')}</td><td>${t.pr ? '#' + t.pr : ''}</td></tr>`)
          .join('')}</tbody></table>`
  return header('Tasks', 'tasks', seg + `<button class="btn primary" data-act="new-task">New task</button>`) + ontoNote() + body
})

Object.assign(ACTS, {
  tmode: (el) => (S.ui.taskMode = el.dataset.m),
  'open-task': (el) => void (location.hash = `#/task/${el.dataset.id}`),
  'new-task': () => {
    modal(`<form data-act="create-task"><h2>New task</h2>
      <label class="field">Title<input class="text" name="title" required/></label>
      <div class="grid g2" style="margin:10px 0">
        <label class="field">Milestone<select name="milestone"><option value="">none</option>${S.milestones.map((m) => `<option value="${m.id}">${m.id} ${esc(m.title)}</option>`).join('')}</select></label>
        <label class="field">Capability<select name="capability"><option value="">none</option>${S.records.filter((r) => r.kind === 'capability' && r.project === 'p-trailhead').map((r) => `<option value="${r.id}">${r.id} ${esc(r.title)}</option>`).join('')}</select></label>
      </div>
      <div class="row"><span class="spacer"></span><button type="button" class="btn" data-act="close-modal">Cancel</button><button class="btn primary">Create</button></div></form>`)
    return false
  },
  'create-task': (form) => {
    const id = mintId('T')
    S.tasks.push({ id, title: form.title.value, state: 'planning/draft', milestone: form.milestone.value || null, capability: form.capability.value || null, depends: [], pr: null, agent: null, impact: 'medium', complexity: 'medium' })
    cmd(`sdlc task create ${slug(form.title.value)} --title "${form.title.value}"`, `wrote tasks/${id}`)
    modal('')
    location.hash = `#/task/${id}`
  },
})

view('task', 'task/:id', 'task', ({ id }) => {
  const t = task(id)
  if (!t) return `<div class="empty">No task ${esc(id)}</div>`
  const pr = S.prs.find((p) => p.number === t.pr)
  const lease = S.leases.find((l) => l.task === t.id)
  const runs = S.runs.filter((r) => r.task === t.id)
  const blocks = S.tasks.filter((x) => x.depends.includes(t.id))
  const next = t.state === 'planning/draft' || t.state === 'planning/needs-definition' ? ['define', 'Define it'] : t.state === 'open/ready' ? ['dispatch', 'Dispatch to an agent'] : null
  return (
    header(`<span class="muted mono" style="font-size:15px">${t.id}</span> ${esc(t.title)}`, 'task', next ? `<button class="btn primary" data-act="task-${next[0]}" data-id="${t.id}">${next[1]}</button>` : '', '<a href="#/tasks">Tasks</a> /') +
    `<div class="grid" style="grid-template-columns:minmax(0,1fr) 300px">
      <div class="stack">
        <div class="card"><h3>Goal</h3><p>${esc(t.title)}.</p><h3>Done when</h3><p class="muted">The acceptance criteria, from the task file.</p></div>
        <div class="card"><h3>Runs</h3>${runs.length ? `<table><tbody>${runs.map((r) => `<tr><td class="mono small">${r.at}</td><td>${r.stage}</td><td>${r.model}</td><td>${r.minutes} min</td><td>$${r.cost.toFixed(2)}</td><td>${esc(r.outcome)}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">None.</p>'}</div>
      </div>
      <div class="stack">
        <div class="card"><dl class="kv"><dt>State</dt><dd>${stateChip(t.state)}</dd><dt>Milestone</dt><dd>${t.milestone ? idLink(t.milestone) : '-'}</dd><dt>Capability</dt><dd>${t.capability ? idLink(t.capability) : '-'}</dd>
          <dt>Impact</dt><dd>${t.impact}</dd><dt>Complexity</dt><dd>${t.complexity}</dd><dt>Depends on</dt><dd>${t.depends.map(idLink).join(' ') || '-'}</dd><dt>Blocks</dt><dd>${blocks.map((b) => idLink(b.id)).join(' ') || '-'}</dd></dl></div>
        ${pr ? `<div class="card"><h3>Pull request</h3><p>#${pr.number} ${esc(pr.title)}</p>${verdictChip(pr.verdict)} <span class="small muted">${pr.rounds} review rounds</span></div>` : ''}
        ${lease ? `<div class="card"><h3>Lease</h3><p>${esc(lease.holder)}, phase <code>${lease.phase}</code>, until ${lease.expires}</p></div>` : ''}
      </div>
    </div>`
  )
})
Object.assign(ACTS, {
  'task-define': (el) => {
    task(el.dataset.id).state = 'open/ready'
    cmd(`/sdlc:task-define ${el.dataset.id} --auto && sdlc task ensure-ready ${el.dataset.id}`, `${el.dataset.id} is ready`)
  },
  'task-dispatch': (el) => {
    const t = task(el.dataset.id)
    t.state = 'in-progress'
    t.agent = 'claude'
    S.leases.push({ task: t.id, holder: 'claude @ mbp', phase: 'implementing', expires: '11:00' })
    S.worktrees.push({ path: `.worktrees/${t.id}`, branch: `task/${t.id}-${slug(t.title).slice(0, 20)}`, dirty: 0, ahead: 0 })
    cmd(`sdlc orchestrate dispatch ${t.id}`, `${t.id} dispatched to claude`)
  },
})

// ---- Milestones and roadmap ----

view('milestones', 'milestones', 'milestones', () =>
  header('Milestones', 'milestones') +
  ontoNote() +
  `<div class="stack">${S.milestones
    .map((m) => {
      const p = msProgress(m)
      return `<a class="card stat" href="#/milestone/${m.id}"><div class="row"><code>${m.id}</code><b>${esc(m.title)}</b><span class="chip">${m.version}</span>${stateChip(m.state)}<span class="spacer"></span><span class="small muted">${p.done} of ${p.ts.length} tasks</span></div>
        <p class="muted small" style="margin:6px 0">${esc(m.goal)}</p><div class="bar"><i style="width:${p.pct}%"></i></div></a>`
    })
    .join('')}</div>`,
)

view('milestone', 'milestone/:id', 'milestones', ({ id }) => {
  const m = ms(id)
  const p = msProgress(m)
  const caps = [...new Set(p.ts.map((t) => t.capability).filter(Boolean))]
  return (
    header(`<span class="muted mono" style="font-size:15px">${m.id}</span> ${esc(m.title)}`, 'milestones', '', '<a href="#/milestones">Milestones</a> /') +
    `<p>${esc(m.goal)}</p><div class="bar" style="margin-bottom:12px"><i style="width:${p.pct}%"></i></div>
    <div class="grid g2"><div class="card"><h3>Tasks</h3>${p.ts.map((t) => `<div class="row">${idLink(t.id)} ${esc(t.title)} <span class="spacer"></span>${stateChip(t.state)}</div>`).join('')}</div>
    <div class="card"><h3>Capabilities it moves</h3>${caps.map((c) => `<div>${idLink(c)} ${esc(rec(c)?.title || '')}</div>`).join('') || '<p class="muted">None.</p>'}</div></div>`
  )
})

view('roadmap', 'roadmap', 'roadmap', () =>
  header(`${ROADMAP.title}`, 'roadmap', `<code class="muted">${ROADMAP.id}</code>`) +
  ontoNote() +
  `<div class="grid g3">${ROADMAP.phases
    .map(
      (ph, i) => `<div class="card"><div class="row"><b>${i + 1}. ${ph.name}</b><span class="spacer"></span><span class="muted small">${ph.when}</span></div>
      ${ph.milestones.map((id) => {
        const m = ms(id)
        const p = msProgress(m)
        return `<div style="margin-top:10px"><a href="#/milestone/${id}">${esc(m.title)}</a> <span class="small muted">${m.version}</span><div class="bar"><i style="width:${p.pct}%"></i></div></div>`
      }).join('') || '<p class="muted" style="margin-top:10px">No milestone yet.</p>'}</div>`,
    )
    .join('')}</div>`,
)

// ---- Notes ----

view('notes', 'notes', 'notes', () =>
  header('Notes', 'notes') +
  ontoNote() +
  `<table><tbody>${S.notesDocs.map((n) => `<tr class="click" data-act="open-note" data-id="${n.id}"><td style="width:90px"><code>${n.id}</code></td><td>${esc(n.title)}</td><td class="muted small">${n.created}</td></tr>`).join('')}</tbody></table>`,
)
ACTS['open-note'] = (el) => void (location.hash = `#/note/${el.dataset.id}`)
view('note', 'note/:id', 'notes', ({ id }) => {
  const n = S.notesDocs.find((x) => x.id === id)
  return header(esc(n.title), 'notes', '', '<a href="#/notes">Notes</a> /') + `<div class="card" style="max-width:720px"><p class="muted small">${n.id} · ${n.created}</p><p>${esc(n.body)}</p></div>`
})

// ---- Work ----

view('work', 'work', 'work', () => {
  const moving = S.tasks.filter((t) => t.state.startsWith('in-progress'))
  return (
    header('Active work', 'work') +
    ontoNote() +
    `<div class="grid g2">
      <div class="card"><h2>In progress</h2>${moving.map((t) => `<div class="row">${idLink(t.id)} ${esc(t.title)}<span class="spacer"></span><span class="chip">${t.agent}</span></div>`).join('') || '<p class="muted">Nothing.</p>'}</div>
      <div class="card"><h2>Leases</h2>${S.leases.map((l) => `<div class="row">${idLink(l.task)} <code>${l.phase}</code><span class="spacer"></span><span class="small muted">${esc(l.holder)}, until ${l.expires}</span></div>`).join('') || '<p class="muted">None.</p>'}</div>
    </div>
    <h2 style="margin-top:16px">Pull requests</h2>
    <table><thead><tr><th>PR</th><th>Title</th><th>Task</th><th>Verdict</th><th>Checks</th><th>Rounds</th><th>Updated</th><th></th></tr></thead><tbody>${S.prs
      .map(
        (p) => `<tr><td>#${p.number}</td><td>${esc(p.title)}<div class="mono small muted">${p.branch}</div></td><td>${p.task ? idLink(p.task) : ''}</td><td>${verdictChip(p.verdict)}</td><td>${p.checks === 'pass' ? '<span class="chip ok">pass</span>' : '<span class="chip err">fail</span>'}</td><td>${p.rounds}</td><td class="small mono">${p.updated.slice(5)}</td>
        <td>${p.verdict === 'NEEDS-RESPONSE' ? `<button class="btn sm" data-act="pr-respond" data-n="${p.number}">Respond</button>` : p.verdict === 'CLEAN' ? `<button class="btn sm" data-act="pr-merge" data-n="${p.number}">Merge</button>` : p.verdict === 'CI-FAILED' ? `<button class="btn sm" data-act="pr-respond" data-n="${p.number}">Fix CI</button>` : ''}</td></tr>`,
      )
      .join('')}</tbody></table>
    <h2 style="margin-top:16px">Worktrees</h2>
    <table><thead><tr><th>Path</th><th>Branch</th><th>Uncommitted</th><th>Ahead</th></tr></thead><tbody>${S.worktrees.map((w) => `<tr><td class="mono small">${w.path}</td><td class="mono small">${w.branch}</td><td>${w.dirty || ''}</td><td>${w.ahead || ''}</td></tr>`).join('')}</tbody></table>`
  )
})
Object.assign(ACTS, {
  'pr-respond': (el) => {
    const p = S.prs.find((x) => x.number === +el.dataset.n)
    p.verdict = 'CLEAN'
    p.checks = 'pass'
    p.rounds++
    p.updated = now()
    cmd(`/sdlc:pr-respond ${p.number}`, `#${p.number} answered, now CLEAN`)
  },
  'pr-merge': (el) => {
    const p = S.prs.find((x) => x.number === +el.dataset.n)
    p.verdict = 'MERGED'
    if (p.task) task(p.task).state = 'closed/done'
    cmd(`gh pr merge ${p.number} --squash && /sdlc:task-close-out`, `#${p.number} merged`)
  },
})

// ---- Dispatch ----

view('dispatch', 'dispatch', 'dispatch', () => {
  const open = S.tasks.filter((t) => !t.state.startsWith('closed/'))
  const ready = open.filter((t) => t.state === 'open/ready' && t.depends.every((d) => task(d)?.state.startsWith('closed/')))
  const blocked = open.filter((t) => t.depends.some((d) => !task(d)?.state.startsWith('closed/')))
  // Layout: one column per depth of the dependency chain.
  const depth = (t, seen = new Set()) => (seen.has(t.id) ? 0 : (seen.add(t.id), Math.max(0, ...t.depends.map((d) => (task(d) ? depth(task(d), seen) + 1 : 0)))))
  const byDepth = {}
  open.forEach((t) => (byDepth[depth(t)] ||= []).push(t))
  const pos = {}
  Object.entries(byDepth).forEach(([d, ts]) => ts.forEach((t, i) => (pos[t.id] = { x: 20 + d * 300, y: 20 + i * 44 })))
  const h = 40 + Math.max(...Object.values(byDepth).map((ts) => ts.length)) * 44
  const edges = open.flatMap((t) => t.depends.filter((d) => pos[d]).map((d) => `<path class="edge" d="M${pos[d].x + 250},${pos[d].y + 15} C${pos[d].x + 275},${pos[d].y + 15} ${pos[t.id].x - 25},${pos[t.id].y + 15} ${pos[t.id].x},${pos[t.id].y + 15}"/>`))
  const nodes = open.map((t) => `<g class="node" data-act="open-task" data-id="${t.id}" transform="translate(${pos[t.id].x},${pos[t.id].y})"><rect width="250" height="30" rx="6" style="stroke:${ready.includes(t) ? 'var(--ok)' : blocked.includes(t) ? 'var(--border)' : 'var(--accent)'}"/><text x="10" y="19"><tspan style="font-family:var(--mono);font-size:11px">${t.id}</tspan> ${esc(t.title.slice(0, 26))}${t.title.length > 26 ? '…' : ''}</text></g>`)
  return (
    header('Dispatch', 'dispatch', `<button class="btn primary" data-act="tick">Run one tick</button>`) +
    ontoNote() +
    `<div class="grid g3" style="margin-bottom:12px">
      <div class="card"><h3>Frontier: ready now</h3>${ready.map((t) => `<div class="row">${idLink(t.id)} ${esc(t.title)}<span class="spacer"></span><button class="btn sm" data-act="task-dispatch" data-id="${t.id}">Dispatch</button></div>`).join('') || '<p class="muted">Nothing ready.</p>'}</div>
      <div class="card"><h3>Blocked</h3>${blocked.map((t) => `<div>${idLink(t.id)} waits on ${t.depends.map(idLink).join(', ')}</div>`).join('') || '<p class="muted">Nothing.</p>'}</div>
      <div class="card"><h3>Needs definition</h3>${open.filter((t) => t.state.startsWith('planning/')).map((t) => `<div>${idLink(t.id)} ${esc(t.title)}</div>`).join('')}</div>
    </div>
    <svg class="graph" viewBox="0 0 920 ${h}" style="height:${h}px">${edges.join('')}${nodes.join('')}</svg>`
  )
})
ACTS.tick = () => {
  S.actionLog.unshift({ at: now(), action: 'orchestrate', result: 'dispatched 0, classified 3 PRs, closed out 0' })
  cmd('sdlc orchestrate run --once', 'one tick: 3 PRs classified')
}

// ---- Sessions ----

view('sessions', 'sessions', 'sessions', () => {
  const sel = S.ui.session || S.sessions[0].id
  const s = S.sessions.find((x) => x.id === sel)
  return (
    header('Sessions', 'sessions', `<button class="btn" data-act="new-session">New terminal</button>`) +
    ontoNote() +
    `<div class="grid" style="grid-template-columns:320px minmax(0,1fr)">
      <table><tbody>${S.sessions.map((x) => `<tr class="click" data-act="pick-session" data-id="${x.id}" style="${x.id === sel ? 'background:var(--accent-soft)' : ''}"><td><b>${esc(x.title)}</b> ${x.live ? '<span class="chip ok">live</span>' : ''}<div class="small muted mono">${x.worktree} · ${x.tool} · ${x.turns} turns</div><div class="small muted">${x.last}</div></td></tr>`).join('')}</tbody></table>
      <div><div class="row" style="margin-bottom:8px"><b>${esc(s.title)}</b><span class="spacer"></span>${s.live ? '' : `<button class="btn sm" data-act="resume" data-id="${s.id}">Resume</button>`}</div>
      <div class="term">$ cd ${s.worktree}\n$ ${s.tool} --resume ${s.id}\n\n${s.live ? '● Working: snapping the line to the nearest trail segment…\n  Read packages/routes/src/snap.ts\n  Edit packages/routes/src/snap.ts (+18 −4)\n  Run bun test packages/routes   12 passed' : '(the session is not running; Resume opens it here)'}</div></div>
    </div>`
  )
})
Object.assign(ACTS, {
  'pick-session': (el) => (S.ui.session = el.dataset.id),
  resume: (el) => {
    const s = S.sessions.find((x) => x.id === el.dataset.id)
    s.live = true
    cmd(`${s.tool} --resume ${s.id}`, `resumed ${s.title}`)
  },
  'new-session': () => {
    const id = 's-' + Math.random().toString(16).slice(2, 6)
    S.sessions.unshift({ id, title: 'New session', worktree: '.', tool: 'claude', last: now(), turns: 0, live: true })
    S.ui.session = id
    cmd('claude', 'new terminal')
  },
})

// ---- Skills, control, activity ----

view('skills', 'skills', 'skills', () =>
  header('Skills', 'skills') +
  `<table><thead><tr><th>Skill</th><th>From</th><th>What it does</th></tr></thead><tbody>${S.skills.map((k) => `<tr><td><code>${k.name}</code>${k.name === 'sdlc-model' ? ` ${phaseBadge('core')}` : ''}</td><td class="small">${esc(k.source)}<div class="mono muted">${esc(k.path)}</div></td><td>${esc(k.about)}</td></tr>`).join('')}</tbody></table>`,
)

view('control', 'control', 'control', () =>
  header('Control', 'control', `<label class="small"><input type="checkbox" data-act="loop" ${S.ui.loop ? 'checked' : ''}/> orchestrator loop on</label>`) +
  ontoNote() +
  `<p class="muted">Bounded actions. Each shows a dry run before it runs. Actions that touch the host work only from the desktop window or with a full token.</p>
  <div class="grid g2">${S.actions
    .map(
      (a) => `<div class="card"><div class="row"><b>${esc(a.name)}</b>${a.danger ? '<span class="chip err">changes files</span>' : ''}</div><p class="muted small">${esc(a.about)}</p><p class="mono small">$ ${esc(a.command)}</p>
      <div class="row"><button class="btn sm" data-act="dry" data-id="${a.id}">Dry run</button><button class="btn sm primary" data-act="run-action" data-id="${a.id}">Run</button></div></div>`,
    )
    .join('')}</div>
  <h2 style="margin-top:16px">Log</h2>
  ${S.actionLog.length ? `<table><tbody>${S.actionLog.map((l) => `<tr><td class="mono small" style="width:150px">${l.at}</td><td><code>${l.action}</code></td><td>${esc(l.result)}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">Nothing has run.</p>'}`,
)
Object.assign(ACTS, {
  loop: () => {
    S.ui.loop = !S.ui.loop
    cmd(S.ui.loop ? 'sdlc orchestrate loop start' : 'sdlc orchestrate loop stop', `loop ${S.ui.loop ? 'on' : 'off'}`)
  },
  dry: (el) => {
    const a = S.actions.find((x) => x.id === el.dataset.id)
    modal(`<h2>Dry run: ${esc(a.name)}</h2><div class="diff">$ ${esc(a.command)} --dry-run\n\nwould: ${a.id === 'cleanup' ? 'remove .worktrees/T-7XMB, delete branch task/T-7XMB-gpx (PR #198 merged)' : a.id === 'follow' ? 'fast-forward 3 commits to origin/main' : a.id === 'validate' ? `check ${S.records.length} records` : 'dispatch T-2LWD; classify #212, #214, #210'}</div>
      <div class="row" style="margin-top:10px"><span class="spacer"></span><button class="btn" data-act="close-modal">Close</button><button class="btn primary" data-act="run-action" data-id="${a.id}">Run it</button></div>`)
    return false
  },
  'run-action': (el) => {
    const a = S.actions.find((x) => x.id === el.dataset.id)
    S.actionLog.unshift({ at: now(), action: a.id, result: 'ok' })
    cmd(a.command, `${a.name}: ok`)
    modal('')
  },
})

view('activity', 'activity', 'activity', () => {
  const total = S.runs.reduce((n, r) => n + r.cost, 0)
  return (
    header('Activity', 'activity') +
    ontoNote() +
    `<div class="grid g3" style="margin-bottom:12px"><div class="card stat"><span>Runs</span><b>${S.runs.length}</b></div><div class="card stat"><span>Spent, last 3 days</span><b>$${total.toFixed(2)}</b></div><div class="card stat"><span>Daily limit</span><b>$20</b></div></div>
    <table><thead><tr><th>When</th><th>Task</th><th>Agent</th><th>Model</th><th>Stage</th><th>Time</th><th>Cost</th><th>Outcome</th></tr></thead><tbody>${S.runs.map((r) => `<tr><td class="mono small">${r.at}</td><td>${idLink(r.task)}</td><td>${r.agent}</td><td class="mono small">${r.model}</td><td>${r.stage}</td><td>${r.minutes} min</td><td>$${r.cost.toFixed(2)}</td><td>${esc(r.outcome)}</td></tr>`).join('')}</tbody></table>`
  )
})
