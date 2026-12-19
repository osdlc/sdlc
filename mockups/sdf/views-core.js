// Screens for the first release of sdlc (0.1): projects, setup, the model, review, check, doors.

// ---- Problems: computed from the records, so fixing a record clears its problem ----

function problems() {
  const out = []
  for (const r of S.records) {
    const file = fileOf(r)
    for (const id of r.related) if (!rec(id)) out.push({ project: r.project, file, record: r.id, level: 'error', rule: 'related', message: `related: [[${id}]] does not resolve to a record` })
    if ((r.kind === 'driver' || r.kind === 'capability') && !r.product) out.push({ project: r.project, file, record: r.id, level: 'error', rule: 'product', message: 'product: required for this kind' })
    if (r.product && !rec(r.product)) out.push({ project: r.project, file, record: r.id, level: 'error', rule: 'product', message: `product: [[${r.product}]] does not resolve` })
    if (r.kind === 'term' && !r.body.Definition) out.push({ project: r.project, file, record: r.id, level: 'warning', rule: 'body', message: 'section "Definition" is missing' })
  }
  return [...out, ...S.problems.filter((p) => !p.record)]
}

// ---- Home ----

view('home', '', 'home', () => {
  const f = focused()
  if (!f.adopted)
    return header(esc(f.name), 'home') + `<div class="empty">This project is not set up yet.<br><br><a class="btn primary" href="#/setup">Start setup</a></div>`
  const recs = S.records.filter((r) => r.project === f.id)
  const review = recs.filter((r) => r.review)
  const probs = problems().filter((p) => p.project === f.id)
  const has = (k) => recs.some((r) => r.kind === k)
  const steps = [
    ['Set up', true, '#/setup/drift'],
    ['Describe the product', has('product'), '#/model/product'],
    ['Write down why: drivers', has('driver'), '#/model/driver'],
    ['Write down what: capabilities', has('capability'), '#/model/capability'],
    ['Nothing waiting for review', !review.length, '#/review'],
    ['No problems', !probs.length, '#/check'],
    ['A coding agent can reach it over MCP', S.agents.some((a) => a.mcp), '#/agents'],
  ]
  return (
    header(esc(f.name), 'home') +
    `<div class="grid g3" style="margin-bottom:12px">${KINDS.map(
      (k) => `<a class="card stat" href="#/model/${k.id}"><span class="row">${kindDot(k.id)}${k.plural}</span><b>${recs.filter((r) => r.kind === k.id).length}</b><span class="muted small">${esc(k.short)}</span></a>`,
    ).join('')}</div>
    <div class="grid g2">
      <div class="card"><h2>Getting the model down</h2>
        <table><tbody>${steps.map(([t, done, href]) => `<tr><td style="width:24px">${done ? '<span style="color:var(--ok)">✓</span>' : '<span class="muted">○</span>'}</td><td><a href="${href}">${t}</a></td></tr>`).join('')}</tbody></table>
      </div>
      <div class="stack">
        <div class="card"><h2>Waiting for you</h2>
          ${review.length ? `<p><a href="#/review">${review.length} records</a> written by agents wait for review.</p>` : '<p class="muted">Nothing to review.</p>'}
          ${probs.length ? `<p><a href="#/check">${probs.length} problems</a> in the records or the config.</p>` : '<p class="muted">No problems.</p>'}
        </div>
        <div class="card"><h2>Recent changes</h2>
          ${[...S.cmds.map((c) => [c.at, 'you', c.result || c.command]), ...S.doorLog.filter((d) => /wrote/.test(d.result)).map((d) => [d.at, d.client, d.result])]
            .slice(0, 6)
            .map(([at, who, what]) => `<div class="row small"><span class="muted mono">${at.slice(5)}</span><b>${esc(who)}</b><span>${esc(what)}</span></div>`)
            .join('') || '<p class="muted">None yet.</p>'}
        </div>
      </div>
    </div>`
  )
})

// ---- Projects ----

view('projects', 'projects', 'projects', () => {
  const rows = S.projects
    .map(
      (p) => `<tr>
      <td><b>${esc(p.name)}</b> ${p.id === S.focus ? '<span class="chip accent">focus</span>' : ''}</td>
      <td class="mono small">${esc(p.path)}<br><span class="muted">${esc(p.remote)}</span></td>
      <td>${p.adopted ? '<span class="chip ok">set up</span>' : '<a class="chip warn" href="#/setup" data-act="focus" data-id="' + p.id + '">not set up</a>'}</td>
      <td class="small">${p.roots.map((r) => `<code>${esc(r.path)}</code>`).join(' ') || '<span class="muted">none</span>'}</td>
      <td class="small">${S.records.filter((r) => r.project === p.id).length}</td>
      <td><div class="row">
        <button class="btn sm" data-act="focus" data-id="${p.id}">Focus</button>
        <label class="small"><input type="checkbox" data-act="scope" data-id="${p.id}" ${S.scope.includes(p.id) ? 'checked' : ''}/> scope</label>
        <button class="btn sm danger" data-act="ask-remove" data-id="${p.id}">Remove</button></div></td>
    </tr>`,
    )
    .join('')
  return (
    header('Projects', 'projects') +
    `<p class="muted">Checkouts this app knows about. The focus is the project the pages show; the scope is which projects the lists read.</p>
    <table><thead><tr><th>Project</th><th>Checkout</th><th>sdlc</th><th>Planning roots</th><th>Records</th><th></th></tr></thead><tbody>${rows}</tbody></table>
    <form class="card row" style="margin-top:12px" data-act="register">
      <b>Register a checkout</b>
      <input class="text mono" name="path" placeholder="~/code/my-project" style="flex:1" required />
      <button class="btn primary">Register</button>
    </form>
    <p class="small muted" style="margin-top:8px">Removing a project forgets it here. Nothing in the checkout is touched.</p>`
  )
})

Object.assign(ACTS, {
  register: (form) => {
    const path = form.path.value.trim()
    const name = path.split('/').filter(Boolean).pop()
    const id = 'p-' + slug(name)
    if (project(id)) return toast(`${name} is already registered`), false
    S.projects.push({ id, name, path, remote: '(no remote)', adopted: false, branch: 'main', entities: null, roots: [] })
    S.focus = id
    S.scope = [id]
    cmd(`(app registry) add ${path}`, `registered ${name}`)
    location.hash = '#/setup'
  },
  'ask-remove': (el) => {
    const p = project(el.dataset.id)
    modal(`<h2>Remove ${esc(p.name)}?</h2><p>The app forgets this checkout. Its files are not touched, and you can register it again.</p>
      <div class="row"><span class="spacer"></span><button class="btn" data-act="close-modal">Cancel</button><button class="btn primary" data-act="remove" data-id="${p.id}">Remove</button></div>`)
    return false
  },
  remove: (el) => {
    const id = el.dataset.id
    if (S.projects.length === 1) return toast('Keep at least one project'), modal(''), false
    S.projects = S.projects.filter((p) => p.id !== id)
    S.scope = S.scope.filter((x) => x !== id)
    if (S.focus === id) S.focus = S.projects[0].id
    if (!S.scope.length) S.scope = [S.focus]
    cmd(`(app registry) remove ${id}`, 'removed')
    modal('')
  },
})

// ---- Setup wizard ----

const KIT_RECORDS = () => [
  ['principle', 'Prefer small reviewable changes', 'published', { Statement: 'A change a person can review in one sitting.' }],
  ['principle', 'Keep one source of truth', 'published', { Statement: 'Each fact is written in one place.' }],
  ['principle', 'Write down why, not only what', 'published', { Statement: 'A choice that is not written down gets argued again.' }],
  ...KINDS.map((k) => ['term', k.name, 'active', { Definition: k.short + '.' }]),
]

function wizard() {
  const w = (S.ui.wizard ||= { project: null, step: 0, answers: {}, later: false })
  if (w.project !== S.focus) Object.assign(w, { project: S.focus, step: 0, answers: {} })
  const steps = SETUP_STEPS.filter((s) => s.phase === 'core' || w.later)
  if (w.step >= steps.length) w.step = steps.length - 1
  for (const s of SETUP_STEPS)
    for (const q of s.questions)
      if (!(q.key in w.answers)) w.answers[q.key] = q.type === 'many' ? q.options.filter((o) => o.rec).map((o) => o.id) : q.type === 'text' ? '' : (q.options.find((o) => o.rec) || q.options[0]).id
  return { w, steps }
}

function setupPlan(w) {
  const a = w.answers
  const f = focused()
  const root = a.folder === 'custom' ? a.entitiesPath || 'docs/model' : 'sdlc/entities'
  const files = [['sdlc/sdlc.yaml', `entities: ${root}`], [`${root}/entities.corpus-schema.md`, `kinds: ${a.kinds.join(', ')}`]]
  for (const k of a.kinds) files.push([`${root}/${kindDef(k).folder}/.gitkeep`, ''])
  if (a.kit === 'yes') for (const [k, t] of KIT_RECORDS()) if (a.kinds.includes(k)) files.push([`${root}/${kindDef(k).folder}/${kindDef(k).prefix}-····-${slug(t)}.md`, 'starter kit'])
  if (a.product && a.kinds.includes('product')) files.push([`${root}/products/PR-····-${slug(a.product)}.md`, 'your product'])
  for (const id of a.agents) files.push([S.agents.find((x) => x.id === id).skillPath, 'the sdlc-model skill'])
  if (a.mcp === 'yes' && a.agents.includes('claude')) files.push(['.mcp.json', 'registers sdlc mcp start'])
  const later = SETUP_STEPS.filter((s) => s.phase !== 'core' && s.id !== 'plan' && w.later)
  if (later.length) files.push(['sdlc/sdlc.yaml', `+ ${later.map((s) => s.id).join(', ')} (Ontological keys)`])
  const choices = { folder: a.folder, entities: root, kinds: a.kinds, kit: a.kit === 'yes', product: a.product || null, agents: a.agents, mcp: a.mcp === 'yes' }
  return { f, root, files, choices }
}

view(
  'setup',
  'setup',
  'setup',
  () => {
    const { w, steps } = wizard()
    const f = focused()
    const s = steps[w.step]
    const intro = f.adopted
      ? `<div class="callout" style="margin-bottom:12px"><b>${esc(f.name)}</b> is set up already. Running setup again shows what would change. <a href="#/setup/drift">See drift</a></div>`
      : ''
    const list = steps
      .map((st, i) => `<li><button data-act="wstep" data-i="${i}" class="${i === w.step ? 'on' : ''} ${i < w.step ? 'done' : ''}"><span class="n">${i < w.step ? '✓' : i + 1}</span><span style="flex:1">${esc(st.title)}</span>${st.phase !== 'core' ? phaseBadge(st.phase) : ''}</button></li>`)
      .join('')
    let body
    if (s.id === 'plan') {
      const { files, choices } = setupPlan(w)
      body = `<p>${files.length} files for <b>${esc(f.name)}</b>. Mode: <b>${esc(SETUP_STEPS[0].questions[1].options.find((o) => o.id === w.answers.apply).name)}</b>.</p>
        <table><thead><tr><th>File</th><th>What</th></tr></thead><tbody>${files.map(([p, what]) => `<tr><td class="mono small">${esc(p)}</td><td class="small muted">${esc(what)}</td></tr>`).join('')}</tbody></table>
        <h3 style="margin-top:14px">The command behind this page</h3>
        <div class="diff">$ sdlc setup plan --choices '${esc(JSON.stringify(choices))}'\n$ sdlc setup apply</div>`
    } else {
      body = s.questions
        .map((q) => {
          if (q.type === 'text')
            return `<label class="field" style="margin-bottom:14px">${esc(q.label)}<input class="text" data-wtext="${q.key}" value="${esc(w.answers[q.key])}" placeholder="${esc(q.placeholder || '')}"/></label>`
          const opts = q.options
            .map((o) => {
              const on = q.type === 'many' ? w.answers[q.key].includes(o.id) : w.answers[q.key] === o.id
              return `<button class="opt ${on ? 'on' : ''}" data-act="wpick" data-q="${q.key}" data-o="${o.id}" data-many="${q.type === 'many'}"><b>${esc(o.name)}</b>${o.desc ? `<span class="muted small">${esc(o.desc)}</span>` : ''}${o.rec ? '<div class="rec">Recommended</div>' : ''}</button>`
            })
            .join('')
          const custom =
            q.key === 'folder' && w.answers.folder === 'custom'
              ? `<label class="field" style="margin-top:8px">Records folder, from the project root<input class="text mono" data-wtext="entitiesPath" value="${esc(w.answers.entitiesPath || 'docs/model')}"/></label>`
              : ''
          return `<div style="margin-bottom:16px"><h3>${esc(q.label)}${q.type === 'many' ? ' <span class="muted" style="text-transform:none">(any)</span>' : ''}</h3><div class="opts">${opts}</div>${custom}</div>`
        })
        .join('')
    }
    const last = w.step === steps.length - 1
    return (
      header('Setup: ' + esc(f.name), 'setup', `<label class="small"><input type="checkbox" data-act="wlater" ${w.later ? 'checked' : ''}/> show Ontological's sections</label>`) +
      intro +
      `<div class="wizard">
        <div class="card"><ol class="steps">${list}</ol></div>
        <div class="card">
          <div class="row"><h2 style="margin:0">${esc(s.title)}</h2>${phaseBadge(s.phase)}</div>
          <p class="muted" style="margin-top:6px">${esc(s.lede)}</p>
          ${body}
          <div class="row" style="margin-top:16px">
            <button class="btn" data-act="wstep" data-i="${w.step - 1}" ${w.step === 0 ? 'disabled' : ''}>Back</button>
            <span class="spacer"></span>
            ${last ? `<button class="btn primary" data-act="wapply">${w.answers.apply === 'dry' ? 'Done' : 'Apply'}</button>` : `<button class="btn primary" data-act="wstep" data-i="${w.step + 1}">Next</button>`}
          </div>
        </div>
      </div>`
    )
  },
  (main) => {
    main.querySelectorAll('[data-wtext]').forEach((el) => el.addEventListener('input', () => (S.ui.wizard.answers[el.dataset.wtext] = el.value)))
  },
)

Object.assign(ACTS, {
  wstep: (el) => (S.ui.wizard.step = Math.max(0, +el.dataset.i)),
  wlater: () => (S.ui.wizard.later = !S.ui.wizard.later),
  wpick: (el) => {
    const a = S.ui.wizard.answers
    const { q, o } = el.dataset
    if (el.dataset.many === 'true') a[q] = a[q].includes(o) ? a[q].filter((x) => x !== o) : [...a[q], o]
    else a[q] = o
  },
  wapply: () => {
    const w = S.ui.wizard
    const { f, root, choices } = setupPlan(w)
    if (w.answers.apply === 'dry') return cmd(`sdlc setup plan --choices '${JSON.stringify(choices)}'`, 'dry run: nothing written'), void (location.hash = '#/')
    f.adopted = true
    f.entities = root
    f.roots = [{ path: '.', name: f.name }]
    const has = (k, t) => S.records.some((r) => r.project === f.id && r.kind === k && r.title === t)
    let product = null
    if (w.answers.product && w.answers.kinds.includes('product')) {
      product = mintId('PR')
      S.records.push(R(f.id, 'product', product, w.answers.product, 'draft', { created: TODAY, provenance: 'setup' }))
    }
    if (w.answers.kit === 'yes')
      for (const [k, t, st, body] of KIT_RECORDS())
        if (w.answers.kinds.includes(k) && !has(k, t)) S.records.push(R(f.id, k, mintId(kindDef(k).prefix), t, st, { created: TODAY, provenance: 'kit:starter', body }))
    for (const id of w.answers.agents) S.agents.find((a) => a.id === id).installed = true
    if (w.answers.mcp === 'yes') for (const id of w.answers.agents) S.agents.find((a) => a.id === id).mcp = true
    cmd('sdlc setup apply', `${f.name} set up${w.answers.apply === 'branch' ? ' on branch sdlc/setup, PR opened' : ''}`)
    location.hash = '#/'
  },
})

view('drift', 'setup/drift', 'drift', () => {
  const f = focused()
  const rows = [
    ['sdlc/sdlc.yaml', 'same', ''],
    [`${f.entities}/entities.corpus-schema.md`, 'same', ''],
    ...S.agents.map((a) => [a.skillPath, a.installed ? (a.id === 'claude' ? 'differs' : 'same') : 'missing', a.installed ? (a.id === 'claude' ? 'The skill on disk is older than the one this sdlc writes.' : '') : `${a.name} has no skill. Setup did not pick it.`]),
  ]
  return (
    header('Drift: ' + esc(f.name), 'drift', `<button class="btn primary" data-act="fix-drift">Write what differs</button>`, '<a href="#/setup">Setup</a> /') +
    `<p class="muted">What setup would write today, against what is on disk.</p>
    <table><thead><tr><th>File</th><th>State</th><th></th></tr></thead><tbody>${rows.map(([p, st, why]) => `<tr><td class="mono small">${esc(p)}</td><td>${st === 'same' ? '<span class="chip ok">same</span>' : st === 'differs' ? '<span class="chip warn">differs</span>' : '<span class="chip">missing</span>'}</td><td class="small muted">${esc(why)}</td></tr>`).join('')}</tbody></table>`
  )
})
ACTS['fix-drift'] = () => cmd('sdlc setup apply --only differs', 'wrote 1 file: .claude/skills/sdlc-model/SKILL.md')

// ---- Model: list of one kind ----

view('model', 'model/:kind', 'model', ({ kind }) => {
  const k = kindDef(kind)
  if (!k) return `<div class="empty">No kind ${esc(kind)}</div>`
  const ui = (S.ui.list ||= { q: '', state: '', review: false })
  const all = scoped(kind)
  const rows = all.filter((r) => (!ui.q || (r.id + ' ' + r.title).toLowerCase().includes(ui.q.toLowerCase())) && (!ui.state || r.state === ui.state) && (!ui.review || r.review))
  const extraCol = k.fields?.[0]
  return (
    header(k.plural, 'model', `<a class="btn primary" href="#/new/${kind}">New ${k.name.toLowerCase()}</a>`) +
    `<p class="muted">${esc(k.short)}. Files in <code>${esc(focused().entities || 'sdlc/entities')}/${k.folder}/</code>.</p>
    <div class="row" style="margin-bottom:10px">
      <input class="text" id="lq" placeholder="Filter by id or title" value="${esc(ui.q)}" style="width:240px"/>
      <select id="ls"><option value="">Any state</option>${k.states.map((s) => `<option ${ui.state === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
      <label class="small"><input type="checkbox" id="lr" ${ui.review ? 'checked' : ''}/> needs review only</label>
      <span class="spacer"></span><span class="muted small">${rows.length} of ${all.length}</span>
    </div>
    ${
      rows.length
        ? `<table><thead><tr><th>Id</th><th>Title</th><th>State</th>${kind !== 'product' ? '<th>Product</th>' : ''}${extraCol ? `<th>${extraCol.label}</th>` : ''}<th>Related</th><th>From</th></tr></thead><tbody>${rows
            .map(
              (r) => `<tr class="click" data-act="open" data-id="${r.id}"><td><code>${r.id}</code></td><td>${esc(r.title)} ${reviewChip(r)} ${projChip(r.project)}</td><td>${stateChip(r.state)}</td>${kind !== 'product' ? `<td>${r.product ? idLink(r.product) : '<span class="muted">-</span>'}</td>` : ''}${extraCol ? `<td>${esc(r.fields[extraCol.key] || '')}</td>` : ''}<td class="small">${r.related.map(idLink).join(' ')}</td><td class="small muted">${esc(r.provenance)}</td></tr>`,
            )
            .join('')}</tbody></table>`
        : `<div class="empty">No ${k.plural.toLowerCase()} ${all.length ? 'match the filter' : 'yet'}. <a href="#/new/${kind}">Write the first one</a>, or ask your coding agent: <code>/sdlc-model ${k.plural.toLowerCase()} for this product</code></div>`
    }`
  )
}, (main) => {
  const ui = S.ui.list
  const q = main.querySelector('#lq')
  q?.addEventListener('input', () => {
    ui.q = q.value
    render()
    const again = document.getElementById('lq')
    again.focus()
    again.setSelectionRange(ui.q.length, ui.q.length)
  })
  main.querySelector('#ls')?.addEventListener('change', (e) => ((ui.state = e.target.value), render()))
  main.querySelector('#lr')?.addEventListener('change', (e) => ((ui.review = e.target.checked), render()))
})
ACTS.open = (el) => void (location.hash = `#/record/${el.dataset.id}`)

// ---- Record ----

function frontmatter(r) {
  const lines = ['---', `type: ${r.kind}`, `id: ${r.id}`, `title: ${r.title}`, `created: ${r.created}`, `state: ${r.state}`]
  if (r.product) lines.push(`product: "[[${r.product}]]"`)
  for (const [k, v] of Object.entries(r.fields)) lines.push(`${k}: ${v}`)
  if (r.related.length) lines.push('related:', ...r.related.map((id) => `  - "[[${id}]]"`))
  if (r.tags.length) lines.push('tags:', ...r.tags.map((t) => `  - ${t}`))
  if (r.provenance && r.provenance !== 'cli') lines.push(`provenance: ${r.provenance}`)
  if (r.review) lines.push('need_human_review: true')
  lines.push('---', '', `# ${r.title}`)
  for (const [h, t] of Object.entries(r.body)) if (t) lines.push('', `## ${h}`, '', t)
  return lines.join('\n')
}

view('record', 'record/:id', 'record', ({ id }) => {
  const r = rec(id)
  if (!r) return `<div class="empty">No record ${esc(id)}. It may be in a project outside the scope.</div>`
  const k = kindDef(r.kind)
  const inbound = S.records.filter((x) => x.related.includes(r.id) || x.product === r.id)
  const tasks = S.tasks.filter((t) => t.capability === r.id)
  const probs = problems().filter((p) => p.record === r.id)
  const tab = S.ui.recTab || 'page'
  return (
    header(
      `<span class="muted mono" style="font-size:15px">${r.id}</span> ${esc(r.title)}`,
      'record',
      `${r.review ? `<button class="btn" data-act="approve" data-id="${r.id}">Approve</button>` : ''}<a class="btn" href="#/edit/${r.id}">Edit</a>`,
      `<a href="#/model/${r.kind}">${k.plural}</a> / ${esc(project(r.project).name)}`,
    ) +
    `${r.review ? `<div class="callout warn" style="margin-bottom:12px">Written by <b>${esc(r.provenance)}</b> on ${r.created}. It waits for a person: <code>need_human_review: true</code>.</div>` : ''}
    ${probs.map((p) => `<div class="callout warn" style="margin-bottom:8px"><b>${p.level}</b> ${esc(p.message)}</div>`).join('')}
    <div class="seg" style="margin-bottom:12px"><button class="${tab === 'page' ? 'on' : ''}" data-act="rtab" data-t="page">Page</button><button class="${tab === 'file' ? 'on' : ''}" data-act="rtab" data-t="file">File</button></div>
    ${
      tab === 'file'
        ? `<p class="mono small muted">${esc(fileOf(r))}</p><div class="diff">${esc(frontmatter(r))}</div>`
        : `<div class="grid" style="grid-template-columns:minmax(0,1fr) 300px">
      <div class="card">
        ${k.sections.map((h) => `<h3>${h}</h3>${r.body[h] ? `<p>${esc(r.body[h])}</p>` : '<p class="muted">Empty.</p>'}`).join('')}
      </div>
      <div class="stack">
        <div class="card"><dl class="kv">
          <dt>Kind</dt><dd>${kindTag(r.kind)}</dd>
          <dt>State</dt><dd><select data-state="${r.id}">${k.states.map((s) => `<option ${s === r.state ? 'selected' : ''}>${s}</option>`).join('')}</select></dd>
          ${r.kind !== 'product' ? `<dt>Product</dt><dd>${r.product ? idLink(r.product) : '<span class="muted">none</span>'}</dd>` : ''}
          ${(k.fields || []).map((f) => `<dt>${f.label}</dt><dd>${esc(r.fields[f.key] || '')}</dd>`).join('')}
          <dt>Tags</dt><dd>${r.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join(' ') || '<span class="muted">none</span>'}</dd>
          <dt>Created</dt><dd>${r.created}</dd>
          <dt>From</dt><dd><code>${esc(r.provenance)}</code></dd>
          <dt>Project</dt><dd>${esc(project(r.project).name)}</dd>
        </dl></div>
        <div class="card"><h3>Links out</h3>${r.related.map((x) => `<div>${idLink(x)} ${esc(rec(x)?.title || '')}</div>`).join('') || '<p class="muted">None.</p>'}
          <h3 style="margin-top:10px">Links in</h3>${inbound.map((x) => `<div>${kindDot(x.kind)} ${idLink(x.id)} ${esc(x.title)}</div>`).join('') || '<p class="muted">None.</p>'}</div>
        ${r.kind === 'capability' ? `<div class="card"><div class="row"><h3 style="margin:0">Tasks</h3>${phaseBadge('onto')}</div>${tasks.map((t) => `<div>${idLink(t.id)} ${esc(t.title)} ${stateChip(t.state)}</div>`).join('') || '<p class="muted">None.</p>'}</div>` : ''}
      </div>
    </div>`
    }`
  )
}, (main, { id }) => {
  main.querySelector('[data-state]')?.addEventListener('change', (e) => {
    const r = rec(id)
    r.state = e.target.value
    cmd(`sdlc ${r.kind} update ${r.id} --set '{"state":"${r.state}"}'`, `${r.id} is ${r.state}`)
    render()
  })
})
ACTS.rtab = (el) => (S.ui.recTab = el.dataset.t)

// ---- Create and edit ----

function editForm(r, isNew) {
  const k = kindDef(r.kind)
  const products = S.records.filter((x) => x.kind === 'product' && x.project === r.project)
  const others = S.records.filter((x) => x.project === r.project && x.id !== r.id)
  return `<form class="card" data-act="${isNew ? 'create' : 'save'}" data-id="${r.id || ''}" data-kind="${r.kind}" style="max-width:820px">
    <div class="grid g2" style="margin-bottom:12px">
      <label class="field">Title<input class="text" name="title" value="${esc(r.title)}" required /></label>
      <label class="field">State<select name="state">${k.states.map((s) => `<option ${s === r.state ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
      ${r.kind !== 'product' ? `<label class="field">Product<select name="product"><option value="">none</option>${products.map((p) => `<option value="${p.id}" ${p.id === r.product ? 'selected' : ''}>${p.id} ${esc(p.title)}</option>`).join('')}</select></label>` : ''}
      ${(k.fields || []).map((f) => `<label class="field">${f.label}<select name="f_${f.key}">${f.options.map((o) => `<option ${o === r.fields[f.key] ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`).join('')}
      <label class="field">Tags, comma between<input class="text" name="tags" value="${esc(r.tags.join(', '))}" /></label>
    </div>
    <h3>Related</h3>
    <div class="row" style="margin-bottom:12px;max-height:140px;overflow:auto">${others
      .filter((x) => x.kind !== 'product')
      .map((x) => `<label class="chip"><input type="checkbox" name="related" value="${x.id}" ${r.related.includes(x.id) ? 'checked' : ''}/>${kindDot(x.kind)}${x.id} ${esc(x.title)}</label>`)
      .join('')}
      ${r.related.filter((id) => !rec(id)).map((id) => `<label class="chip err"><input type="checkbox" name="related" value="${id}" checked/>${id} (does not resolve)</label>`).join('')}</div>
    ${k.sections.map((h) => `<label class="field" style="margin-bottom:10px">${h}<textarea class="text" name="s_${h}">${esc(r.body[h] || '')}</textarea></label>`).join('')}
    <div class="row"><span class="muted small">${isNew ? 'Writes a new file.' : 'Changes the file in place.'} No delete in 0.1.</span><span class="spacer"></span>
      <a class="btn" href="${isNew ? `#/model/${r.kind}` : `#/record/${r.id}`}">Cancel</a><button class="btn primary">${isNew ? 'Create' : 'Save'}</button></div>
  </form>`
}

function readForm(form, r) {
  const k = kindDef(r.kind)
  const next = {
    title: form.title.value.trim(),
    state: form.state.value,
    product: form.product ? form.product.value || null : null,
    tags: form.tags.value.split(',').map((t) => t.trim()).filter(Boolean),
    related: [...form.querySelectorAll('[name=related]:checked')].map((i) => i.value),
    fields: Object.fromEntries((k.fields || []).map((f) => [f.key, form['f_' + f.key].value])),
    body: Object.fromEntries(k.sections.map((h) => [h, form['s_' + h].value.trim()])),
  }
  return next
}

view('new', 'new/:kind', 'edit', ({ kind }) => {
  const k = kindDef(kind)
  const product = S.records.find((x) => x.kind === 'product' && x.project === S.focus)
  const blank = R(S.focus, kind, '', '', k.states[0], { product: kind !== 'product' ? product?.id : null })
  return header('New ' + k.name.toLowerCase(), 'edit', '', `<a href="#/model/${kind}">${k.plural}</a> /`) + editForm(blank, true)
})
view('edit', 'edit/:id', 'edit', ({ id }) => {
  const r = rec(id)
  return header('Edit ' + r.id, 'edit', '', `<a href="#/record/${id}">${esc(r.title)}</a> /`) + editForm(r, false)
})

Object.assign(ACTS, {
  create: (form) => {
    const kind = form.dataset.kind
    const k = kindDef(kind)
    const r = R(S.focus, kind, mintId(k.prefix), '', '', { created: TODAY })
    Object.assign(r, readForm(form, r))
    S.records.push(r)
    const flags = [r.product && `--product ${r.product}`, r.related.length && `--related ${r.related.join(',')}`, r.tags.length && `--tags ${r.tags.join(',')}`, r.state !== k.states[0] && `--state ${r.state}`]
    cmd(`sdlc ${kind} create ${slug(r.title)} --title "${r.title}" ${flags.filter(Boolean).join(' ')}`.trim(), `wrote ${kindDef(kind).folder}/${r.id}-${slug(r.title)}.md`)
    location.hash = `#/record/${r.id}`
  },
  save: (form) => {
    const r = rec(form.dataset.id)
    const next = readForm(form, r)
    const set = {}
    for (const [key, v] of Object.entries(next)) if (JSON.stringify(v) !== JSON.stringify(r[key])) set[key] = v
    Object.assign(r, next)
    cmd(`sdlc ${r.kind} update ${r.id} --set '${JSON.stringify(set)}'`, Object.keys(set).length ? `updated ${r.id}: ${Object.keys(set).join(', ')}` : 'no change')
    location.hash = `#/record/${r.id}`
  },
})

// ---- Graph ----

view('graph', 'graph', 'graph', () => {
  const W = 210, H = 30, GAP = 12
  const cols = { product: 30, driver: 290, capability: 550 }
  const side = ['principle', 'term', 'decision']
  const nodes = []
  let top = 20
  for (const pid of S.scope) {
    const recs = S.records.filter((r) => r.project === pid)
    if (!recs.length) continue
    nodes.push({ label: project(pid).name, x: 30, y: top })
    top += 24
    let bottom = top
    for (const k of Object.keys(cols)) {
      recs.filter((r) => r.kind === k).forEach((r, i) => {
        nodes.push({ r, x: cols[k], y: top + i * (H + GAP) })
        bottom = Math.max(bottom, top + (i + 1) * (H + GAP))
      })
    }
    let sy = top
    for (const k of side)
      for (const r of recs.filter((r) => r.kind === k)) {
        nodes.push({ r, x: 810, y: sy })
        sy += H + GAP
      }
    bottom = Math.max(bottom, sy)
    top = bottom + 20
  }
  const at = Object.fromEntries(nodes.filter((n) => n.r).map((n) => [n.r.id, n]))
  const edges = []
  for (const n of nodes.filter((n) => n.r)) {
    if (n.r.product && at[n.r.product]) edges.push([n, at[n.r.product], ''])
    for (const id of n.r.related) if (at[id]) edges.push([n, at[id], 'rel'])
  }
  const path = ([a, b, cls]) => {
    const [x1, y1, x2, y2] = a.x > b.x ? [a.x, a.y + H / 2, b.x + W, b.y + H / 2] : a.x < b.x ? [a.x + W, a.y + H / 2, b.x, b.y + H / 2] : [a.x + W, a.y + H / 2, b.x + W, b.y + H / 2]
    const mx = a.x === b.x ? x1 + 40 : (x1 + x2) / 2
    return `<path class="edge ${cls}" d="M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}"/>`
  }
  const node = (n) =>
    n.r
      ? `<g class="node ${n.r.review ? 'review' : ''}" data-act="open" data-id="${n.r.id}" transform="translate(${n.x},${n.y})"><rect width="${W}" height="${H}" rx="6" style="stroke:var(--k-${n.r.kind})"/><text x="10" y="19"><tspan style="font-family:var(--mono);font-size:11px;fill:var(--k-${n.r.kind})">${n.r.id}</tspan> ${esc(n.r.title.length > 22 ? n.r.title.slice(0, 21) + '…' : n.r.title)}</text></g>`
      : `<text x="${n.x}" y="${n.y + 12}" style="font-weight:700">${esc(n.label)}</text>`
  return (
    header('Graph', 'graph') +
    `<div class="row small muted" style="margin-bottom:8px">${KINDS.map((k) => `<span class="row">${kindDot(k.id)}${k.plural}</span>`).join('')}<span>solid: product · dashed: related · dashed box: needs review</span></div>
    <svg class="graph" viewBox="0 0 1040 ${top}" style="height:${top}px">${edges.map(path).join('')}${nodes.map(node).join('')}</svg>`
  )
})

// ---- Kinds ----

view('kinds', 'kinds', 'kinds', () => {
  return (
    header('Kinds', 'kinds') +
    `<p class="muted">The kinds this project keeps, from <code>${esc(focused().entities || 'sdlc/entities')}/entities.corpus-schema.md</code> and the sdlc profile it names. Read only here.</p>
    <table><thead><tr><th>Kind</th><th>Id</th><th>Folder</th><th>States</th><th>Sections</th><th>Records</th><th></th></tr></thead><tbody>${KINDS.map(
      (k) => `<tr><td>${kindDot(k.id)} <b>${k.name}</b><br><span class="small muted">${esc(k.short)}</span></td><td><code>${k.prefix}-XXXX</code></td><td class="mono small">${k.folder}/</td><td class="small">${k.states.map(stateChip).join(' ')}</td><td class="small">${k.sections.join(', ')}</td><td>${scoped(k.id).length}</td><td><button class="btn sm" data-act="schema" data-k="${k.id}">Schema</button></td></tr>`,
    ).join('')}</tbody></table>
    <p class="small muted" style="margin-top:8px">State lists other than the decision's are placeholders in this mockup.</p>`
  )
})
ACTS.schema = (el) => {
  const k = kindDef(el.dataset.k)
  const schema = {
    $id: `sdlc/${k.id}`,
    type: 'object',
    required: ['type', 'id', 'title', 'created'],
    properties: {
      type: { const: k.id },
      id: { pattern: `^${k.prefix}-[0-9A-Z]{4}$` },
      state: { enum: k.states },
      ...(k.id !== 'product' ? { product: { 'x-ref': 'product' } } : {}),
      related: { type: 'array', items: { 'x-ref': '*' } },
      need_human_review: { type: 'boolean' },
    },
  }
  modal(`<div class="row"><h2 style="margin:0">${k.name}</h2><span class="spacer"></span><button class="btn sm" data-act="close-modal">Close</button></div>
    <p class="small muted">$ sdlc entities get-schema ${k.id}</p><div class="diff">${esc(JSON.stringify(schema, null, 2))}</div>`)
  return false
}

// ---- Review ----

view('review', 'review', 'review', () => {
  const items = scoped().filter((r) => r.review)
  return (
    header('Review', 'review', items.length ? `<button class="btn primary" data-act="approve-all">Approve all ${items.length}</button>` : '') +
    `<p class="muted">An agent that writes over MCP or HTTP marks the record <code>need_human_review: true</code>. It stays marked until a person approves it. The mark is a record, not a lock.</p>
    ${
      items.length
        ? items
            .map(
              (r) => `<div class="card" style="margin-bottom:10px">
      <div class="row">${kindTag(r.kind)} ${idLink(r.id)} <b>${esc(r.title)}</b> ${projChip(r.project)}<span class="spacer"></span>
        <span class="small muted">by <code>${esc(r.provenance)}</code>, ${r.created}</span></div>
      <div class="diff" style="margin-top:8px">${esc(frontmatter(r)).split('\n').map((l) => `<span class="add">+ ${l}</span>`).join('\n')}</div>
      <div class="row" style="margin-top:8px"><span class="spacer"></span>
        <a class="btn" href="#/edit/${r.id}">Edit first</a>
        <button class="btn" data-act="ask-reject" data-id="${r.id}">Reject…</button>
        <button class="btn primary" data-act="approve" data-id="${r.id}">Approve</button></div>
    </div>`,
            )
            .join('')
        : '<div class="empty">Nothing waits for review. Records an agent writes over MCP or HTTP show up here. Try one from <a href="#/doors">Doors</a>.</div>'
    }`
  )
})

Object.assign(ACTS, {
  approve: (el) => {
    const r = rec(el.dataset.id)
    r.review = false
    cmd(`sdlc review approve ${r.id}`, `${r.id} approved`)
  },
  'approve-all': () => {
    const items = scoped().filter((r) => r.review)
    items.forEach((r) => (r.review = false))
    cmd(`sdlc review approve ${items.map((r) => r.id).join(' ')}`, `${items.length} approved`)
  },
  'ask-reject': (el) => {
    const r = rec(el.dataset.id)
    const end = kindDef(r.kind).states.at(-1)
    modal(`<h2>Reject ${r.id}?</h2><p class="muted">0.1 has no delete and no reject command. These are the choices. Each is an open question in the spec.</p>
      <div class="stack">
        <button class="opt" data-act="reject" data-id="${r.id}" data-how="state"><b>Set it to ${esc(end)}</b><span class="muted small">Keeps the file as a record that it was turned down. <code>sdlc ${r.kind} update ${r.id} --set '{"state":"${end}"}'</code></span></button>
        <button class="opt" data-act="reject" data-id="${r.id}" data-how="delete"><b>Delete the file</b><span class="muted small">Not in 0.1. Would need <code>sdlc ${r.kind} delete</code>, or <code>git rm</code>.</span></button>
        <button class="opt" data-act="close-modal"><b>Leave it marked</b><span class="muted small">It stays in this queue.</span></button>
      </div>`)
    return false
  },
  reject: (el) => {
    const r = rec(el.dataset.id)
    if (el.dataset.how === 'delete') {
      S.records = S.records.filter((x) => x !== r)
      cmd(`git rm ${fileOf(r)}`, `${r.id} deleted (not in 0.1)`)
    } else {
      r.state = kindDef(r.kind).states.at(-1)
      r.review = false
      cmd(`sdlc ${r.kind} update ${r.id} --set '{"state":"${r.state}","need_human_review":null}'`, `${r.id} set to ${r.state}`)
    }
    modal('')
  },
})

// ---- Check ----

view('check', 'check', 'check', () => {
  const list = problems().filter((p) => S.scope.includes(p.project))
  const errs = list.filter((p) => p.level === 'error').length
  return (
    header('Check', 'check', `<button class="btn" data-act="run-check">Run again</button>`) +
    `<p class="muted">The config and every record, checked against the kinds. ${errs ? `<b style="color:var(--err)">${errs} errors</b>: <code>sdlc entities validate</code> exits 1.` : list.length ? 'Warnings only: exit 0.' : 'Clean: exit 0.'}</p>
    ${
      list.length
        ? `<table><thead><tr><th></th><th>File</th><th>Rule</th><th>Problem</th><th></th></tr></thead><tbody>${list
            .map(
              (p, i) => `<tr><td>${p.level === 'error' ? '<span class="chip err">error</span>' : '<span class="chip warn">warning</span>'}</td><td class="mono small">${esc(p.file)} ${projChip(p.project)}</td><td><code>${p.rule}</code></td><td>${esc(p.message)}</td>
              <td>${p.record ? `<a class="btn sm" href="#/edit/${p.record}">Fix</a>` : `<button class="btn sm" data-act="fix-config" data-i="${S.problems.indexOf(p)}">Fix</button>`}</td></tr>`,
            )
            .join('')}</tbody></table>`
        : '<div class="empty">No problems.</div>'
    }`
  )
})
Object.assign(ACTS, {
  'run-check': () => cmd('sdlc config validate && sdlc entities validate', `${problems().filter((p) => S.scope.includes(p.project)).length} problems`),
  'fix-config': (el) => {
    S.problems.splice(+el.dataset.i, 1)
    cmd('(edit) sdlc/sdlc.yaml: entites → entities', 'config fixed')
  },
})

// ---- Doors ----

const MCP_TOOLS = [
  ...KINDS.flatMap((k) => ['create', 'get', 'list', 'update'].map((v) => [`${k.id}_${v}`, v === 'get' || v === 'list'])),
  ['entities_validate', true],
  ['entities_get-schema', true],
  ['config_validate', true],
  ['review_list', true],
]

view('doors', 'doors', 'doors', () => {
  const d = S.doors
  const reads = MCP_TOOLS.filter(([, r]) => r)
  const writes = MCP_TOOLS.filter(([, r]) => !r)
  return (
    header('Doors', 'doors') +
    `<p class="muted">The ways in: MCP for coding agents, HTTP for scripts, and a static site to read. One server serves one project. Every write from MCP or HTTP is marked for review.</p>
    <div class="grid g3">
      <div class="card"><div class="row"><h2 style="margin:0">MCP</h2><span class="spacer"></span><span class="chip ${d.mcp.running ? 'ok' : ''}">${d.mcp.running ? 'on' : 'off'}</span></div>
        <p class="small mono muted">sdlc mcp start${d.mcp.readOnly ? ' --read-only' : ''}</p>
        <p>${reads.length} read tools${d.mcp.readOnly ? '' : `, ${writes.length} write tools`}. Clients: ${d.mcp.clients.join(', ') || 'none'}.</p>
        <div class="row"><button class="btn sm" data-act="door" data-d="mcp">${d.mcp.running ? 'Stop' : 'Start'}</button>
          <label class="small"><input type="checkbox" data-act="mcp-ro" ${d.mcp.readOnly ? 'checked' : ''}/> read only</label>
          <a class="btn sm" href="#/agents">Register…</a></div></div>
      <div class="card"><div class="row"><h2 style="margin:0">HTTP</h2><span class="spacer"></span><span class="chip ${d.http.running ? 'ok' : ''}">${d.http.running ? 'on' : 'off'}</span></div>
        <p class="small mono muted">sdlc serve-api --port ${d.http.port}</p>
        <p>127.0.0.1 only. Bearer token <code>${esc(d.http.token)}</code></p>
        <div class="row"><button class="btn sm" data-act="door" data-d="http">${d.http.running ? 'Stop' : 'Start'}</button><button class="btn sm" data-act="rotate">New token</button></div></div>
      <div class="card"><div class="row"><h2 style="margin:0">Site</h2><span class="spacer"></span>${phaseBadge('core')}</div>
        <p class="small mono muted">sdlc site build</p>
        <p>${d.site.pages} pages in <code>${esc(d.site.out)}</code>, built ${esc(d.site.built)}.</p>
        <div class="row"><button class="btn sm" data-act="site">Build now</button></div>
        <p class="small muted">Is the site in 0.1? It is not in D-7QKM.</p></div>
    </div>
    <div class="grid g2" style="margin-top:12px">
      <form class="card" data-act="agent-write">
        <h2>Try it: an agent writes a record</h2>
        <p class="small muted">What happens when a coding agent calls a write tool over MCP.</p>
        <div class="row"><select name="kind">${KINDS.map((k) => `<option value="${k.id}" ${k.id === 'capability' ? 'selected' : ''}>${k.id}_create</option>`).join('')}</select>
          <input class="text" name="title" value="Plan a route with friends" style="flex:1"/>
          <select name="door"><option value="mcp">over MCP</option><option value="http">over HTTP</option></select>
          <button class="btn primary">Call</button></div>
      </form>
      <div class="card"><h2>What the tools are</h2>
        <div class="small" style="columns:2">${MCP_TOOLS.map(([n, r]) => `<div><code>${n}</code> ${r ? '' : '<span class="chip warn">write</span>'}</div>`).join('')}</div>
        <p class="small muted">A tool name is the command path joined with _. review approve is cli-only, so it is not here.</p></div>
    </div>
    <h2 style="margin-top:16px">Calls</h2>
    <table><thead><tr><th>When</th><th>Door</th><th>Client</th><th>Call</th><th>Result</th></tr></thead><tbody>${S.doorLog.map((l) => `<tr><td class="mono small">${l.at}</td><td>${l.door.toUpperCase()}</td><td>${esc(l.client)}</td><td><code>${esc(l.call)}</code></td><td class="small">${esc(l.result)}</td></tr>`).join('')}</tbody></table>`
  )
})

Object.assign(ACTS, {
  door: (el) => {
    const d = S.doors[el.dataset.d]
    d.running = !d.running
    cmd(el.dataset.d === 'mcp' ? 'sdlc mcp start' : `sdlc serve-api --port ${S.doors.http.port}`, `${el.dataset.d.toUpperCase()} ${d.running ? 'started' : 'stopped'}`)
  },
  'mcp-ro': () => {
    S.doors.mcp.readOnly = !S.doors.mcp.readOnly
    cmd(`sdlc mcp start${S.doors.mcp.readOnly ? ' --read-only' : ''}`, `MCP restarted${S.doors.mcp.readOnly ? ', read only' : ''}`)
  },
  rotate: () => {
    S.doors.http.token = 'sdlc_tok_' + Math.random().toString(36).slice(2, 6) + '…' + Math.random().toString(36).slice(2, 6)
    cmd('(app) rotate the serve-api token', 'new token')
  },
  site: () => {
    S.doors.site.built = now()
    S.doors.site.pages = S.records.filter((r) => r.project === S.focus).length + 6
    cmd('sdlc site build', `${S.doors.site.pages} pages`)
  },
  'agent-write': (form) => {
    const door = form.door.value
    if (door === 'mcp' && (!S.doors.mcp.running || S.doors.mcp.readOnly)) return toast(S.doors.mcp.running ? 'MCP is read only: the write tools are not offered' : 'MCP is off'), false
    if (door === 'http' && !S.doors.http.running) return toast('HTTP is off. Start it first.'), false
    const kind = form.kind.value
    const k = kindDef(kind)
    const product = S.records.find((x) => x.kind === 'product' && x.project === S.focus)
    const r = R(S.focus, kind, mintId(k.prefix), form.title.value.trim(), k.states[0], { created: TODAY, review: true, provenance: door === 'mcp' ? 'mcp:claude-code' : 'http:serve-api', product: kind !== 'product' ? product?.id : null })
    S.records.push(r)
    const call = door === 'mcp' ? `${kind}_create` : `POST /commands/${kind}/create`
    S.doorLog.unshift({ at: now(), door, client: door === 'mcp' ? 'Claude Code' : 'curl', call, result: `wrote ${r.id}, marked for review` })
    cmd(`(${door.toUpperCase()}) ${call} {"title":"${r.title}"}`, `${r.id} written, waits for review`)
  },
})

// ---- Coding agents ----

view('agents', 'agents', 'agents', () =>
  header('Coding agents', 'agents') +
  `<p class="muted">sdlc calls no model. Your coding agent drafts records with the <code>sdlc-model</code> skill and reaches them over MCP.</p>
  <table><thead><tr><th>Agent</th><th>On this computer</th><th>Skill</th><th>MCP</th><th></th></tr></thead><tbody>${S.agents
    .map(
      (a) => `<tr><td><b>${a.name}</b></td><td>${a.found ? '<span class="chip ok">found</span>' : '<span class="chip">not found</span>'}</td>
      <td>${a.installed ? '<span class="chip ok">installed</span>' : '<span class="chip">no</span>'}<div class="mono small muted">${a.skillPath}</div></td>
      <td>${a.mcp ? '<span class="chip ok">registered</span>' : '<span class="chip">no</span>'}</td>
      <td><div class="row">${a.installed ? '' : `<button class="btn sm" data-act="install-skill" data-id="${a.id}" ${a.found ? '' : 'disabled'}>Install skill</button>`}
        ${a.mcp ? '' : `<button class="btn sm" data-act="register-mcp" data-id="${a.id}" ${a.found ? '' : 'disabled'}>Register MCP</button>`}
        <button class="btn sm" data-act="show-skill">View skill</button></div></td></tr>`,
    )
    .join('')}</tbody></table>
  <div class="card" style="margin-top:12px"><h2>Ask your agent</h2>
    <p>From inside the agent: <code>/sdlc-model capabilities for DR-3QX9</code>. It reads with <code>driver_get</code> and <code>capability_list</code>, and writes drafts with <code>capability_create</code>. They show up in <a href="#/review">Review</a>.</p></div>`,
)
Object.assign(ACTS, {
  'install-skill': (el) => {
    const a = S.agents.find((x) => x.id === el.dataset.id)
    a.installed = true
    cmd(`(write) ${a.skillPath}`, `skill installed for ${a.name}`)
  },
  'register-mcp': (el) => {
    const a = S.agents.find((x) => x.id === el.dataset.id)
    a.mcp = true
    if (!S.doors.mcp.clients.includes(a.name)) S.doors.mcp.clients.push(a.name)
    cmd(`sdlc mcp register --agent ${a.id}`, `${a.name} can reach sdlc over MCP`)
  },
  'show-skill': () => {
    modal(`<div class="row"><h2 style="margin:0">sdlc-model</h2><span class="spacer"></span><button class="btn sm" data-act="close-modal">Close</button></div>
      <div class="diff">---
name: sdlc-model
description: Draft product, driver, capability, principle, term and decision records as drafts for a person to review.
---

1. Read what exists: the <kind>_list and <kind>_get tools over MCP.
2. Ask the user what is missing.
3. Write each record with the kind's create tool. It is marked for review.
4. Tell the user to open Review in SDF, or run sdlc review list.</div>`)
    return false
  },
})

// ---- Settings ----

view('settings', 'settings', 'settings', () =>
  header('Settings', 'settings') +
  `<div class="grid g2">
    <div class="card"><h2>Look</h2><p>Theme: <b>${document.documentElement.dataset.theme}</b> <button class="btn sm" onclick="toggleTheme()">Switch</button></p></div>
    <div class="card"><h2>sdlc</h2><dl class="kv"><dt>CLI</dt><dd class="mono small">~/.bun/bin/sdlc (0.1.0)</dd><dt>Found by</dt><dd>PATH</dd></dl></div>
    <div class="card"><h2>Sharing</h2><p>Share this app on the local network. Plain HTTP: only on a network you trust.</p>
      <label><input type="checkbox" data-act="share" ${S.ui.share ? 'checked' : ''}/> share on 192.168.1.20:16175</label>
      ${S.ui.share ? '<p class="small">View-only token: <code>view_k2Xq…9pLm</code></p>' : ''}</div>
    <div class="card"><h2>This mockup</h2><p>The data lives in memory and resets on reload. Spec notes are kept in this browser.</p>
      <button class="btn" onclick="location.reload()">Reset the data</button></div>
  </div>
  <h2 style="margin-top:16px">Keys</h2>
  <table><tbody>${[['/', 'Go to an id'], ['[ and ]', 'Previous and next screen'], ['n', 'Spec notes'], ['f', '0.1 screens only, or all'], ['t', 'Light or dark'], ['Esc', 'Close a dialog']].map(([k, v]) => `<tr><td style="width:120px"><code>${k}</code></td><td>${v}</td></tr>`).join('')}</tbody></table>`,
)
ACTS.share = () => (S.ui.share = !S.ui.share)

// ---- Spec ----

const AREAS = () =>
  NAV().map((g) => ({
    group: g.group,
    items: [...new Map(g.items.map(([path, label, key]) => [key, [path, label, key]])).values()].map(([path, label, key]) => [key === 'model' ? 'model/capability' : path, key === 'model' ? 'Model lists' : label, key]),
  }))

view('spec', 'spec', 'spec', () => {
  const extra = [['record', 'Record page', 'record'], ['edit', 'Create and edit', 'edit'], ['drift', 'Drift', 'drift']]
  const areas = AREAS()
  areas[1].items.splice(1, 0, ...extra.slice(0, 2).map(([k, l]) => ['record/C-8FJA', l, k]))
  areas[0].items.push(['setup/drift', 'Drift', 'drift'])
  const counts = Object.fromEntries(Object.keys(PHASES).map((p) => [p, Object.values(SPEC).filter((s) => s.phase === p).length]))
  const noted = Object.entries(S.userNotes).filter(([, v]) => v.trim())
  return (
    header('Spec', 'spec', `<button class="btn" data-act="copy-notes">Copy spec and notes as markdown</button>`) +
    `<p class="muted">Every screen in this mockup, the phase it belongs to, where its data comes from, and what is not decided. Open a screen and press <code>n</code> to read and write notes beside it.</p>
    <div class="row" style="margin-bottom:12px">${Object.entries(PHASES).map(([p, v]) => `${phaseBadge(p)} <span class="small muted">${counts[p]} ${counts[p] === 1 ? 'screen' : 'screens'}: ${esc(v.title)}</span>`).join('&nbsp;&nbsp;')}</div>
    <table><thead><tr><th>Area</th><th>Screen</th><th>Phase</th><th>What it is for</th><th>Data from</th><th>Open</th><th>Notes</th></tr></thead><tbody>${areas
      .flatMap((a) =>
        a.items.map(
          ([path, label, key], i) =>
            `<tr><td class="muted small">${i ? '' : a.group}</td><td><a href="#/${path}">${label}</a></td><td>${phaseBadge(SPEC[key].phase)}</td><td class="small">${esc(SPEC[key].purpose)}</td><td class="mono small">${esc(SPEC[key].source)}</td><td>${SPEC[key].questions.length || ''}</td><td>${S.userNotes[key]?.trim() ? '✎' : ''}</td></tr>`,
        ),
      )
      .join('')}</tbody></table>
    <h2 style="margin-top:18px">Open questions</h2>
    <table><tbody>${Object.entries(SPEC)
      .flatMap(([key, s]) => s.questions.map((q) => `<tr><td style="width:120px"><code>${key}</code></td><td>${phaseBadge(s.phase)}</td><td>${esc(q)}</td></tr>`))
      .join('')}</tbody></table>
    <h2 style="margin-top:18px">Your notes</h2>
    ${noted.length ? noted.map(([k, v]) => `<div class="card" style="margin-bottom:8px"><b><code>${k}</code></b><p style="white-space:pre-wrap;margin-top:6px">${esc(v)}</p></div>`).join('') : '<p class="muted">None yet.</p>'}`
  )
})

ACTS['copy-notes'] = () => {
  const lines = ['# SDF mockup: spec and notes', '', '| Screen | Phase | What it is for | Data from | Open questions | Notes |', '| --- | --- | --- | --- | --- | --- |']
  for (const [key, s] of Object.entries(SPEC))
    lines.push(`| ${key} | ${PHASES[s.phase].label} | ${s.purpose} | \`${s.source}\` | ${s.questions.join('<br>')} | ${(S.userNotes[key] || '').replace(/\n/g, '<br>')} |`)
  navigator.clipboard?.writeText(lines.join('\n')).then(
    () => toast('Copied'),
    () => toast('Copy failed: the browser blocked the clipboard'),
  )
  return false
}
