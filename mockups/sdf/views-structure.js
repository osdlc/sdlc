// Screens for the later beeline phases: a project across repositories, the module graph, and the
// code graph. None of this is designed yet; the screens show what the phases promise.

view('workspace', 'workspace', 'workspace', () => {
  const links = S.records.filter((r) => r.related.some((id) => rec(id) && rec(id).project !== r.project))
  return (
    header('Repos and roots', 'workspace') +
    `<p class="muted">One project can span several repositories, and one repository can hold several planning roots. Each root has its own <code>sdlc/sdlc.yaml</code>.</p>
    <div class="grid g2">
      <div class="card"><h2>Tree</h2>${S.projects
        .map(
          (p) => `<div style="margin-bottom:10px"><div class="row"><b>${esc(p.name)}</b><span class="mono small muted">${esc(p.remote)}</span></div>
          ${p.roots.map((r) => `<div class="row" style="padding-left:18px">└ <code>${esc(r.path)}</code> ${esc(r.name)} <span class="spacer"></span><span class="small muted">${r.path === '.' ? S.records.filter((x) => x.project === p.id).length + ' records' : '0 records'}</span></div>`).join('') || '<div class="muted small" style="padding-left:18px">not set up</div>'}</div>`,
        )
        .join('')}</div>
      <div class="card"><h2>Links across repositories</h2>
        ${links.length ? links.map((r) => `<div>${idLink(r.id)} → ${r.related.filter((id) => rec(id)?.project !== r.project).map(idLink).join(', ')}</div>`).join('') : '<p class="muted">None yet. A capability in trailhead could link to <code>trailhead-tiles:C-T1LE</code>.</p>'}
        <form class="row" style="margin-top:10px" data-act="cross-link">
          <select name="from">${S.records.filter((r) => r.project === 'p-trailhead' && r.kind === 'capability').map((r) => `<option value="${r.id}">${r.id} ${esc(r.title)}</option>`).join('')}</select>
          <span>→</span>
          <select name="to">${S.records.filter((r) => r.project === 'p-tiles' && r.kind === 'capability').map((r) => `<option value="${r.id}">${r.id} ${esc(r.title)}</option>`).join('')}</select>
          <button class="btn sm">Link</button></form>
        <p class="small muted">How a link names a record in another repo is not decided (M-ZLTF).</p></div>
    </div>`
  )
})
ACTS['cross-link'] = (form) => {
  const r = rec(form.from.value)
  if (!r.related.includes(form.to.value)) r.related.push(form.to.value)
  cmd(`sdlc capability update ${r.id} --set '{"related":["…","trailhead-tiles:${form.to.value}"]}'`, `linked ${r.id} to ${form.to.value} in trailhead-tiles`)
}

view('modules', 'modules', 'modules', () => {
  const units = [...new Set(MODULES.map((m) => m.unit))]
  const pos = {}
  units.forEach((u, i) => MODULES.filter((m) => m.unit === u).forEach((m, j) => (pos[m.id] = { x: 30 + i * 300, y: 50 + j * 50 })))
  const h = 60 + Math.max(...units.map((u) => MODULES.filter((m) => m.unit === u).length)) * 50
  const edges = MODULES.flatMap((m) =>
    m.deps.map((d) => {
      const a = pos[m.id], b = pos[d]
      const cross = MODULES.find((x) => x.id === d).project !== m.project
      return `<path class="edge" style="${cross ? 'stroke:var(--violet);stroke-width:2' : ''}" d="M${a.x + 220},${a.y + 15} C${a.x + 260},${a.y + 15} ${b.x - 40},${b.y + 15} ${b.x},${b.y + 15}"/>`
    }),
  )
  const sel = S.ui.module
  const m = MODULES.find((x) => x.id === sel)
  return (
    header('Module graph', 'modules') +
    `<p class="muted">Packages and services from the manifests, grouped by control unit. A purple edge crosses a repository.</p>
    <svg class="graph" viewBox="0 0 920 ${h}" style="height:${h}px">
      ${units.map((u, i) => `<text x="${30 + i * 300}" y="30" style="font-weight:700">${esc(u)}</text>`).join('')}
      ${edges.join('')}
      ${MODULES.map((x) => `<g class="node" data-act="pick-module" data-id="${x.id}" transform="translate(${pos[x.id].x},${pos[x.id].y})"><rect width="220" height="30" rx="6" style="stroke:${x.id === sel ? 'var(--accent)' : 'var(--border)'}"/><text x="10" y="19">${esc(x.name)} <tspan class="muted" style="font-size:11px;fill:var(--muted)">${x.kind}</tspan></text></g>`).join('')}
    </svg>
    ${m ? `<div class="card" style="margin-top:12px"><h2>${esc(m.name)}</h2><dl class="kv"><dt>Kind</dt><dd>${m.kind}</dd><dt>Control unit</dt><dd>${esc(m.unit)}</dd><dt>Repository</dt><dd>${esc(project(m.project).name)}</dd><dt>Depends on</dt><dd>${m.deps.join(', ') || '-'}</dd><dt>Used by</dt><dd>${MODULES.filter((x) => x.deps.includes(m.id)).map((x) => x.name).join(', ') || '-'}</dd><dt>Capabilities</dt><dd>${m.id === 'routes' ? idLink('C-8FJA') : m.id === 'tiles-server' ? idLink('C-T1LE') : '<span class="muted">none claimed</span>'}</dd></dl></div>` : '<p class="muted" style="margin-top:8px">Pick a module.</p>'}`
  )
})
ACTS['pick-module'] = (el) => (S.ui.module = el.dataset.id)

view('code', 'code', 'code', () => {
  const q = (S.ui.codeQ || '').toLowerCase()
  const hits = SYMBOLS.filter((s) => !q || (s.name + s.file).toLowerCase().includes(q))
  const sel = SYMBOLS.find((s) => s.name === S.ui.symbol) || hits[0]
  return (
    header('Code graph', 'code') +
    `<p class="muted">Files, symbols and the calls between them, down to a call into another repository.</p>
    <div class="grid" style="grid-template-columns:340px minmax(0,1fr)">
      <div><input class="text" id="cq" placeholder="Find a symbol or file" value="${esc(S.ui.codeQ || '')}" style="width:100%;margin-bottom:8px"/>
        <table><tbody>${hits.map((s) => `<tr class="click" data-act="pick-symbol" data-n="${s.name}" style="${s === sel ? 'background:var(--accent-soft)' : ''}"><td><code>${s.name}</code> <span class="small muted">${s.kind}</span><div class="mono small muted">${s.file}</div></td></tr>`).join('')}</tbody></table></div>
      ${
        sel
          ? `<div class="card"><h2><code>${sel.name}</code></h2><p class="mono small muted">${sel.file}</p>
        <div class="grid g2"><div><h3>Calls</h3>${sel.calls.map((c) => (SYMBOLS.some((s) => s.name === c) ? `<div><a href="#/code" data-act="pick-symbol" data-n="${c}"><code>${c}</code></a></div>` : `<div><code>${esc(c)}</code> <span class="chip" style="color:var(--violet)">other repo</span></div>`)).join('') || '<p class="muted">Nothing.</p>'}</div>
        <div><h3>Called by</h3>${sel.calledBy.map((c) => `<div><a href="#/code" data-act="pick-symbol" data-n="${c}"><code>${c}</code></a></div>`).join('') || '<p class="muted">Nothing.</p>'}</div></div></div>`
          : '<div class="empty">No symbol matches.</div>'
      }
    </div>`
  )
}, (main) => {
  const q = main.querySelector('#cq')
  q.addEventListener('input', () => {
    S.ui.codeQ = q.value
    render()
    const again = document.getElementById('cq')
    again.focus()
    again.setSelectionRange(q.value.length, q.value.length)
  })
})
ACTS['pick-symbol'] = (el) => (S.ui.symbol = el.dataset.n)
