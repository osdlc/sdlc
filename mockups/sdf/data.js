// Seed data for the SDF mockup. Everything here is made up. The app copies it into memory on load,
// so every change made in the page is lost on reload. The example project is the one from the 0.1
// mockup (#4): Trailhead, an app for planning hikes.

const TODAY = '2026-12-19'

// Phases a screen can belong to. `core` is the first release of sdlc (0.1).
const PHASES = {
  core: { label: '0.1', title: 'In the first release of sdlc' },
  next: { label: 'Phase 2-3', title: 'Beeline phases 2 and 3: code model, projects across repos' },
  later: { label: 'Phase 4-5', title: 'Beeline phases 4 and 5: code graph, calls across repos' },
  onto: { label: 'Ontological', title: 'Stays in Ontological (the wrapper), not in sdlc core' },
}

// The six kinds of the first release. State lists other than the decision's are placeholders: the
// profile (corpus-schema) is the source, and it is not read by this mockup.
const KINDS = [
  {
    id: 'product',
    name: 'Product',
    plural: 'Products',
    prefix: 'PR',
    folder: 'products',
    states: ['draft', 'active', 'retired'],
    short: 'A thing this project builds and ships',
    sections: ['Summary', 'Who it is for', 'Notes'],
  },
  {
    id: 'driver',
    name: 'Driver',
    plural: 'Drivers',
    prefix: 'DR',
    folder: 'drivers',
    states: ['proposed', 'accepted', 'addressed', 'dropped'],
    short: 'Why the product exists: a pain, a need, a goal',
    sections: ['Summary', 'Evidence', 'Notes'],
    fields: [{ key: 'kind', label: 'Kind', options: ['pain-point', 'annoyance', 'goal', 'constraint'] }],
  },
  {
    id: 'capability',
    name: 'Capability',
    plural: 'Capabilities',
    prefix: 'C',
    folder: 'capabilities',
    states: ['planned', 'building', 'shipped', 'retired'],
    short: 'One thing a product does for the people who use it',
    sections: ['Summary', 'Behaviour', 'Out of scope', 'Notes'],
  },
  {
    id: 'principle',
    name: 'Principle',
    plural: 'Principles',
    prefix: 'P',
    folder: 'principles',
    states: ['draft', 'published', 'retired'],
    short: 'A durable belief that guides choices when no rule applies',
    sections: ['Statement', 'Why', 'In practice'],
  },
  {
    id: 'term',
    name: 'Term',
    plural: 'Terms',
    prefix: 'TM',
    folder: 'terms',
    states: ['draft', 'active', 'deprecated'],
    short: 'One word of the project, and the one thing it means here',
    sections: ['Definition', 'Not to be confused with'],
  },
  {
    id: 'decision',
    name: 'Decision',
    plural: 'Decisions',
    prefix: 'D',
    folder: 'decisions',
    states: ['open/proposed', 'open/accepted', 'closed/superseded', 'closed/deprecated'],
    short: 'A recorded choice between options, with the reason for it',
    sections: ['Summary', 'Context', 'Decision', 'Why', 'Options considered', 'Consequences'],
  },
]

// Registered projects. `adopted: false` is a checkout with no sdlc/sdlc.yaml yet.
const PROJECTS = [
  {
    id: 'p-trailhead',
    name: 'trailhead',
    path: '~/code/trailhead',
    remote: 'github.com/acme/trailhead',
    adopted: true,
    branch: 'main',
    entities: 'sdlc/entities',
    roots: [
      { path: '.', name: 'trailhead' },
      { path: 'apps/mobile', name: 'mobile' },
    ],
  },
  {
    id: 'p-tiles',
    name: 'trailhead-tiles',
    path: '~/code/trailhead-tiles',
    remote: 'github.com/acme/trailhead-tiles',
    adopted: true,
    branch: 'main',
    entities: 'sdlc/entities',
    roots: [{ path: '.', name: 'trailhead-tiles' }],
  },
  {
    id: 'p-notes',
    name: 'field-notes',
    path: '~/code/field-notes',
    remote: 'github.com/acme/field-notes',
    adopted: false,
    branch: 'main',
    entities: null,
    roots: [],
  },
]

// Records. `body` maps a section heading to its text. `review` is need_human_review.
const R = (project, kind, id, title, state, extra = {}) => ({
  project,
  kind,
  id,
  title,
  state,
  created: extra.created || '2026-12-16',
  tags: extra.tags || [],
  related: extra.related || [],
  product: extra.product || null,
  fields: extra.fields || {},
  provenance: extra.provenance || 'cli',
  review: !!extra.review,
  body: extra.body || {},
})

const RECORDS = [
  R('p-trailhead', 'product', 'PR-7K2M', 'Trailhead', 'active', {
    body: {
      Summary: 'A phone app that plans a day hike and keeps working where there is no signal.',
      'Who it is for': 'People who hike on weekends and plan the night before.',
    },
  }),
  R('p-trailhead', 'driver', 'DR-3QX9', 'No signal on the trail', 'accepted', {
    product: 'PR-7K2M',
    fields: { kind: 'pain-point' },
    body: {
      Summary: 'Most trails lose signal within a mile. A route that needs the network is gone when it is needed.',
      Evidence: 'Eight of ten people in the first interviews named it.',
    },
  }),
  R('p-trailhead', 'driver', 'DR-H5WT', 'Planning takes an evening', 'accepted', {
    product: 'PR-7K2M',
    fields: { kind: 'pain-point' },
    body: { Summary: 'Picking a route means four tabs: a map, a forecast, a trail report and a parking page.' },
  }),
  R('p-trailhead', 'driver', 'DR-8NLC', 'Too many apps', 'proposed', {
    product: 'PR-7K2M',
    fields: { kind: 'annoyance' },
    review: true,
    provenance: 'mcp:claude-code',
    created: '2026-12-18',
    body: { Summary: 'A hike uses a map app, a weather app and a notes app. People want one.' },
  }),
  R('p-trailhead', 'capability', 'C-8FJA', 'Plan a route', 'building', {
    product: 'PR-7K2M',
    related: ['DR-H5WT'],
    body: {
      Summary: 'Pick a start, an end and stops, and see distance, climb and time.',
      Behaviour: 'Snaps to known trails. Shows the forecast for the day picked.',
    },
  }),
  R('p-trailhead', 'capability', 'C-2MRD', 'Use a route offline', 'planned', {
    product: 'PR-7K2M',
    related: ['DR-3QX9', 'C-V6N0'],
    review: true,
    provenance: 'skill:sdlc-model',
    created: '2026-12-18',
    body: {
      Summary: 'A saved route, its map and its notes open with no network.',
      Behaviour: 'Position comes from GPS alone. The route shows where you are against it.',
    },
  }),
  R('p-trailhead', 'capability', 'C-V6N0', 'Download map tiles', 'planned', {
    product: 'PR-7K2M',
    related: ['DR-3QX9'],
    review: true,
    provenance: 'skill:sdlc-model',
    created: '2026-12-18',
    body: { Summary: 'Before a hike, fetch the tiles around a route so the map draws offline.' },
  }),
  R('p-trailhead', 'capability', 'C-4WQE', 'Share a route', 'planned', {
    product: 'PR-7K2M',
    related: ['DR-0000'],
    body: { Summary: 'Send a route to a friend as a link or a GPX file.' },
  }),
  R('p-trailhead', 'principle', 'P-0QF2', 'Prefer small reviewable changes', 'published', {
    tags: ['principle/project'],
    provenance: 'kit:starter',
    body: { Statement: 'A change a person can review in one sitting.' },
  }),
  R('p-trailhead', 'principle', 'P-6WNA', 'Keep one source of truth', 'published', {
    tags: ['principle/project'],
    provenance: 'kit:starter',
    body: { Statement: 'Each fact is written in one place, and everything else points at it.' },
  }),
  R('p-trailhead', 'principle', 'P-B3K8', 'Write down why, not only what', 'published', {
    tags: ['principle/project'],
    provenance: 'kit:starter',
    body: { Statement: 'A choice that is not written down gets argued again.' },
  }),
  R('p-trailhead', 'principle', 'P-4TLE', 'Works with no signal', 'draft', {
    body: { Statement: 'Every screen a hiker needs on the trail works offline.' },
  }),
  R('p-trailhead', 'term', 'TM-1HZD', 'Product', 'active', {
    provenance: 'kit:starter',
    body: { Definition: 'A thing this project builds and ships.' },
  }),
  R('p-trailhead', 'term', 'TM-5RCV', 'Driver', 'active', {
    provenance: 'kit:starter',
    body: { Definition: 'A reason the product exists: a pain, a need or a goal.' },
  }),
  R('p-trailhead', 'term', 'TM-7EJM', 'Capability', 'active', {
    provenance: 'kit:starter',
    body: { Definition: 'One thing a product does for the people who use it.' },
  }),
  R('p-trailhead', 'term', 'TM-9BXC', 'Loop', 'draft', { body: {} }),
  R('p-trailhead', 'decision', 'D-K1Y7', 'Store routes as GPX', 'open/accepted', {
    related: ['C-8FJA', 'C-4WQE'],
    body: {
      Summary: 'A route is saved as a GPX file.',
      Why: 'Every other hiking tool reads it, so sharing needs no converter.',
    },
  }),
  R('p-trailhead', 'decision', 'D-2PQA', 'Tiles come from our own server', 'open/proposed', {
    related: ['C-V6N0'],
    review: true,
    provenance: 'http:serve-api',
    created: '2026-12-19',
    body: { Summary: 'Map tiles are served by trailhead-tiles, not a paid provider.' },
  }),
  R('p-tiles', 'product', 'PR-Q8ZT', 'Trailhead Tiles', 'active', {
    body: { Summary: 'A small server that cuts and serves vector map tiles for Trailhead.' },
  }),
  R('p-tiles', 'driver', 'DR-W2AV', 'Tile providers charge per request', 'accepted', {
    product: 'PR-Q8ZT',
    fields: { kind: 'constraint' },
    body: { Summary: 'Offline downloads fetch thousands of tiles at once. A paid provider bills each one.' },
  }),
  R('p-tiles', 'capability', 'C-T1LE', 'Serve vector tiles', 'building', {
    product: 'PR-Q8ZT',
    related: ['DR-W2AV'],
    body: { Summary: 'Serve z/x/y tiles from a prebuilt archive, with cache headers.' },
  }),
  R('p-tiles', 'capability', 'C-B8OX', 'Cut a region on request', 'planned', {
    product: 'PR-Q8ZT',
    body: { Summary: 'Given a box, return one archive of every tile inside it.' },
  }),
  R('p-tiles', 'term', 'TM-ZX10', 'Tile', 'active', {
    body: { Definition: 'One square of map at one zoom level, addressed as z/x/y.' },
  }),
]

// Problems a check finds. `level` is error or warning. Fixed by editing the record.
const PROBLEMS = [
  {
    project: 'p-trailhead',
    file: 'sdlc/entities/capabilities/C-4WQE-share-a-route.md',
    record: 'C-4WQE',
    level: 'error',
    rule: 'related',
    message: 'related: [[DR-0000]] does not resolve to a record',
  },
  {
    project: 'p-trailhead',
    file: 'sdlc/entities/terms/TM-9BXC-loop.md',
    record: 'TM-9BXC',
    level: 'warning',
    rule: 'body',
    message: 'section "Definition" is missing',
  },
  {
    project: 'p-tiles',
    file: 'sdlc/sdlc.yaml',
    record: null,
    level: 'warning',
    rule: 'unknown-key',
    message: 'entites: unknown key, not read (did you mean entities?)',
  },
]

// The skill and the coding agents it can be installed for.
const AGENTS = [
  { id: 'claude', name: 'Claude Code', found: true, skillPath: '.claude/skills/sdlc-model/SKILL.md', installed: true, mcp: true },
  { id: 'codex', name: 'Codex', found: true, skillPath: '.codex/skills/sdlc-model/SKILL.md', installed: false, mcp: false },
  { id: 'pi', name: 'pi', found: false, skillPath: '.pi/skills/sdlc-model/SKILL.md', installed: false, mcp: false },
]

// The doors: MCP, HTTP and the static site. One server per project.
const DOORS = {
  mcp: { running: true, readOnly: false, clients: ['Claude Code'] },
  http: { running: false, port: 16180, token: 'sdlc_tok_8fJ2…q1Xw' },
  site: { built: '2026-12-18 17:02', out: 'sdlc/.local/site', pages: 23 },
}

// Calls agents made through the doors, newest first.
const DOOR_LOG = [
  { at: '2026-12-19 09:41', door: 'http', client: 'curl', call: 'POST /commands/decision/create', result: 'wrote D-2PQA, marked for review' },
  { at: '2026-12-18 16:20', door: 'mcp', client: 'Claude Code', call: 'driver_create', result: 'wrote DR-8NLC, marked for review' },
  { at: '2026-12-18 16:19', door: 'mcp', client: 'Claude Code', call: 'capability_list', result: '4 records' },
  { at: '2026-12-18 16:19', door: 'mcp', client: 'Claude Code', call: 'driver_get DR-3QX9', result: 'ok' },
  { at: '2026-12-18 11:05', door: 'mcp', client: 'Claude Code', call: 'capability_update C-8FJA', result: 'refused: would clear need_human_review' },
]

// ---- Ontological-only data: planning, work, agents ----

const TASKS = [
  { id: 'T-4HQ2', title: 'Route planner: snap a line to trails', state: 'in-progress', milestone: 'M-1ROU', capability: 'C-8FJA', depends: [], pr: 212, agent: 'claude', impact: 'high', complexity: 'medium' },
  { id: 'T-9ZKP', title: 'Route planner: distance, climb and time', state: 'open/ready', milestone: 'M-1ROU', capability: 'C-8FJA', depends: ['T-4HQ2'], pr: null, agent: null, impact: 'high', complexity: 'small' },
  { id: 'T-2LWD', title: 'Forecast for the day of the hike', state: 'open/ready', milestone: 'M-1ROU', capability: 'C-8FJA', depends: [], pr: null, agent: null, impact: 'medium', complexity: 'small' },
  { id: 'T-7XMB', title: 'Save a route as GPX', state: 'closed/done', milestone: 'M-1ROU', capability: 'C-8FJA', depends: [], pr: 198, agent: 'codex', impact: 'medium', complexity: 'small' },
  { id: 'T-5DNE', title: 'Offline store for saved routes', state: 'planning/draft', milestone: 'M-6OFF', capability: 'C-2MRD', depends: [], pr: null, agent: null, impact: 'high', complexity: 'large' },
  { id: 'T-0QAR', title: 'Download tiles around a route', state: 'planning/draft', milestone: 'M-6OFF', capability: 'C-V6N0', depends: ['T-5DNE'], pr: null, agent: null, impact: 'high', complexity: 'medium' },
  { id: 'T-3VYT', title: 'Show position against the route with GPS only', state: 'planning/needs-definition', milestone: 'M-6OFF', capability: 'C-2MRD', depends: ['T-5DNE'], pr: null, agent: null, impact: 'high', complexity: 'medium' },
  { id: 'T-8FUC', title: 'Fix the README install steps', state: 'in-progress', milestone: null, capability: null, depends: [], pr: 214, agent: 'claude', impact: 'low', complexity: 'small' },
]

const MILESTONES = [
  { id: 'M-1ROU', title: 'Plan a route end to end', version: '0.2.0', state: 'open/active', goal: 'A person plans a hike in one app, in under ten minutes.' },
  { id: 'M-6OFF', title: 'Works offline', version: '0.3.0', state: 'open/draft', goal: 'A saved route, its map and its notes work with no signal.' },
]

const ROADMAP = {
  id: 'RM-4TRL',
  title: 'Trailhead to a first public beta',
  phases: [
    { name: 'Plan', milestones: ['M-1ROU'], when: 'Jan' },
    { name: 'Offline', milestones: ['M-6OFF'], when: 'Feb-Mar' },
    { name: 'Share', milestones: [], when: 'Apr' },
  ],
}

const NOTES = [
  { id: 'N-2FQ8', title: 'Interviews, round one', created: '2026-12-02', body: 'Ten people. Eight named the lack of signal first. Five plan the night before. Three use paper maps as a backup.' },
  { id: 'N-7MTE', title: 'Tile server options', created: '2026-12-10', body: 'Paid providers bill per tile. A region of 20 km square at zoom 15 is about 9,000 tiles. Our own server costs a small VM.' },
]

const PRS = [
  { number: 212, title: 'Route planner: snap a line to trails', branch: 'task/T-4HQ2-snap', task: 'T-4HQ2', verdict: 'NEEDS-RESPONSE', checks: 'pass', rounds: 1, updated: '2026-12-19 08:12' },
  { number: 214, title: 'Fix the README install steps', branch: 'task/T-8FUC-readme', task: 'T-8FUC', verdict: 'CI-FAILED', checks: 'fail', rounds: 0, updated: '2026-12-19 09:30' },
  { number: 210, title: 'Bump the map library', branch: 'deps/maplibre-5', task: null, verdict: 'CLEAN', checks: 'pass', rounds: 0, updated: '2026-12-18 14:02' },
  { number: 198, title: 'Save a route as GPX', branch: 'task/T-7XMB-gpx', task: 'T-7XMB', verdict: 'MERGED', checks: 'pass', rounds: 2, updated: '2026-12-17 10:40' },
]

const LEASES = [
  { task: 'T-4HQ2', holder: 'claude @ mbp', phase: 'responding', expires: '09:58' },
  { task: 'T-8FUC', holder: 'claude @ mbp', phase: 'awaiting-review', expires: '10:30' },
]

const WORKTREES = [
  { path: '.worktrees/T-4HQ2', branch: 'task/T-4HQ2-snap', dirty: 2, ahead: 3 },
  { path: '.worktrees/T-8FUC', branch: 'task/T-8FUC-readme', dirty: 0, ahead: 1 },
  { path: '.worktrees/spike-tiles', branch: 'spike/tiles', dirty: 7, ahead: 0 },
]

const SESSIONS = [
  { id: 's-81a2', title: 'Snap a line to trails', worktree: '.worktrees/T-4HQ2', tool: 'claude', last: '2026-12-19 09:40', turns: 46, live: true },
  { id: 's-77c0', title: 'README install steps', worktree: '.worktrees/T-8FUC', tool: 'claude', last: '2026-12-19 09:29', turns: 12, live: false },
  { id: 's-6f19', title: 'Model the product', worktree: '.', tool: 'claude', last: '2026-12-18 16:21', turns: 31, live: false },
  { id: 's-5b33', title: 'Save a route as GPX', worktree: '.', tool: 'codex', last: '2026-12-17 10:12', turns: 58, live: false },
]

const SKILLS = [
  { name: 'sdlc-model', source: 'project', path: '.claude/skills/sdlc-model', about: 'Draft product, driver, capability, principle, term and decision records as drafts for a person to review.' },
  { name: 'task-work', source: 'plugin sdlc', path: '', about: 'Pick up a ready task, work it in a worktree and open a PR.' },
  { name: 'pr-respond', source: 'plugin sdlc', path: '', about: 'Answer review comments on an open task PR.' },
  { name: 'task-define', source: 'plugin sdlc', path: '', about: 'Fill a task until it meets the implementation-ready contract.' },
]

const ACTIONS = [
  { id: 'orchestrate', name: 'Run one orchestrate tick', about: 'Dispatch ready tasks, classify open PRs, close out merged ones.', command: 'sdlc orchestrate run --once', danger: false },
  { id: 'follow', name: 'Follow origin/main', about: 'Fast-forward the served checkout to origin/main.', command: 'sdlc project follow .', danger: false },
  { id: 'validate', name: 'Validate every record', about: 'Check every record against its kind.', command: 'sdlc entities validate', danger: false },
  { id: 'cleanup', name: 'Clean up merged branches', about: 'Remove worktrees and branches whose PRs merged.', command: 'sdlc project cleanup', danger: true },
]

const RUNS = [
  { at: '2026-12-19 09:30', task: 'T-8FUC', agent: 'claude', model: 'claude-sonnet-5-5', stage: 'implement', minutes: 6, cost: 0.41, outcome: 'pr opened' },
  { at: '2026-12-19 08:05', task: 'T-4HQ2', agent: 'claude', model: 'claude-opus-5-5', stage: 'respond', minutes: 14, cost: 1.92, outcome: 'pushed' },
  { at: '2026-12-18 15:44', task: 'T-4HQ2', agent: 'claude', model: 'claude-opus-5-5', stage: 'implement', minutes: 38, cost: 4.1, outcome: 'pr opened' },
  { at: '2026-12-17 10:01', task: 'T-7XMB', agent: 'codex', model: 'gpt-5.2', stage: 'implement', minutes: 22, cost: 1.3, outcome: 'merged' },
]

// ---- Structure: module graph and code graph ----

const MODULES = [
  { id: 'app', project: 'p-trailhead', name: 'apps/mobile', kind: 'app', unit: 'mobile', deps: ['ui', 'routes', 'tiles-client'] },
  { id: 'ui', project: 'p-trailhead', name: 'packages/ui', kind: 'library', unit: 'trailhead', deps: [] },
  { id: 'routes', project: 'p-trailhead', name: 'packages/routes', kind: 'library', unit: 'trailhead', deps: ['gpx'] },
  { id: 'gpx', project: 'p-trailhead', name: 'packages/gpx', kind: 'library', unit: 'trailhead', deps: [] },
  { id: 'tiles-client', project: 'p-trailhead', name: 'packages/tiles-client', kind: 'library', unit: 'trailhead', deps: ['tiles-server'] },
  { id: 'tiles-server', project: 'p-tiles', name: 'trailhead-tiles (server)', kind: 'service', unit: 'trailhead-tiles', deps: [] },
]

const SYMBOLS = [
  { file: 'packages/routes/src/snap.ts', name: 'snapToTrail', kind: 'function', calls: ['nearestSegment', 'toGpx'], calledBy: ['planRoute'] },
  { file: 'packages/routes/src/plan.ts', name: 'planRoute', kind: 'function', calls: ['snapToTrail', 'climbProfile'], calledBy: ['RoutePlannerScreen'] },
  { file: 'packages/routes/src/climb.ts', name: 'climbProfile', kind: 'function', calls: [], calledBy: ['planRoute'] },
  { file: 'packages/gpx/src/write.ts', name: 'toGpx', kind: 'function', calls: [], calledBy: ['snapToTrail', 'shareRoute'] },
  { file: 'packages/tiles-client/src/fetch.ts', name: 'fetchRegion', kind: 'function', calls: ['GET /region (trailhead-tiles)'], calledBy: ['downloadForRoute'] },
  { file: 'apps/mobile/src/screens/RoutePlanner.tsx', name: 'RoutePlannerScreen', kind: 'component', calls: ['planRoute'], calledBy: [] },
]

// Setup: the wizard's steps. `core` steps are the four sections 0.1 needs; the rest come from SDF's
// onboarding mock (solutions/ontological/desktop/src-nuxt/app/components/onboarding) and stay in
// Ontological.
const SETUP_STEPS = [
  {
    id: 'connect',
    phase: 'core',
    title: 'Connect your project',
    lede: 'Where the project is, and where sdlc keeps its files.',
    questions: [
      { key: 'folder', label: 'Where should sdlc keep its files?', type: 'one', options: [
        { id: 'sdlc', name: 'sdlc/ at the project root', desc: 'Config in sdlc/sdlc.yaml, records in sdlc/entities/.', rec: true },
        { id: 'custom', name: 'Records somewhere else', desc: 'Config stays in sdlc/sdlc.yaml. You name the records folder.' },
      ] },
      { key: 'apply', label: 'How should the files be written?', type: 'one', options: [
        { id: 'branch', name: 'As one pull request', desc: 'Written to a branch for you to review.', rec: true },
        { id: 'direct', name: 'Into my working copy', desc: 'You commit the files yourself.' },
        { id: 'dry', name: 'Just show me', desc: 'Nothing is written.' },
      ] },
    ],
  },
  {
    id: 'kinds',
    phase: 'core',
    title: 'The kinds',
    lede: 'Which kinds of record this project keeps. Each gets a folder under sdlc/entities/.',
    questions: [
      { key: 'kinds', label: 'Which kinds?', type: 'many', options: KINDS.map((k) => ({ id: k.id, name: k.name, desc: k.short, rec: true })) },
    ],
  },
  {
    id: 'kit',
    phase: 'core',
    title: 'Starter kit',
    lede: 'A few records so the project is not empty: three principles and six terms.',
    questions: [
      { key: 'kit', label: 'Add the starter kit?', type: 'one', options: [
        { id: 'yes', name: 'Yes', desc: '3 principles and 6 terms, as drafts you can edit.', rec: true },
        { id: 'no', name: 'No', desc: 'Start empty.' },
      ] },
      { key: 'product', label: 'Name the product', type: 'text', placeholder: 'Field Notes' },
    ],
  },
  {
    id: 'agent',
    phase: 'core',
    title: 'Your coding agent',
    lede: 'sdlc calls no model. Drafting is a skill your coding agent runs, and the agent reaches the records over MCP.',
    questions: [
      { key: 'agents', label: 'Install the skill for', type: 'many', options: AGENTS.map((a) => ({ id: a.id, name: a.name, desc: a.found ? 'Found on this computer.' : 'Not found on this computer.', rec: a.found })) },
      { key: 'mcp', label: 'Register the MCP server with them?', type: 'one', options: [
        { id: 'yes', name: 'Yes', desc: 'sdlc mcp register for each agent picked above.', rec: true },
        { id: 'no', name: 'Not now', desc: 'You can do it later from Doors.' },
      ] },
    ],
  },
  { id: 'checks', phase: 'onto', title: 'Automatic checks', lede: 'Formatting, lint, type check and tests, and when they run.', questions: [
    { key: 'checks', label: 'Which checks should run?', type: 'many', options: [
      { id: 'fmt', name: 'Formatting' }, { id: 'lint', name: 'Lint' }, { id: 'types', name: 'Type check' }, { id: 'test', name: 'Tests' },
    ] },
  ] },
  { id: 'review', phase: 'onto', title: 'AI review', lede: 'A reviewer reads each change against your standards.', questions: [
    { key: 'strict', label: 'How strict?', type: 'one', options: [
      { id: 'advise', name: 'Advise only', rec: true }, { id: 'clear', name: 'Stop on clear rule breaks' }, { id: 'all', name: 'Stop on anything it finds' },
    ] },
  ] },
  { id: 'routing', phase: 'onto', title: 'Who does what', lede: 'Which model does which job.', questions: [
    { key: 'mix', label: 'What balance?', type: 'one', options: [
      { id: 'thrifty', name: 'Keep costs low' }, { id: 'balanced', name: 'Balanced', rec: true }, { id: 'best', name: 'Best quality' }, { id: 'local', name: 'Keep it on my machine' },
    ] },
  ] },
  { id: 'sandbox', phase: 'onto', title: 'Where agents run', lede: 'A copy on this computer, a container, or another machine.', questions: [
    { key: 'where', label: 'Where should an agent run?', type: 'one', options: [
      { id: 'copy', name: 'A separate copy on this computer', rec: true }, { id: 'container', name: 'A sealed container (planned)' }, { id: 'machine', name: 'Another machine (planned)' },
    ] },
  ] },
  { id: 'level', phase: 'onto', title: 'Automation level', lede: 'How far agents go before a person steps in.', questions: [
    { key: 'level', label: 'How much should run without you?', type: 'one', options: [
      { id: 'watch', name: 'Watch only' }, { id: 'assist', name: 'Do the work, I review', rec: true }, { id: 'full', name: 'Do the work and the review rounds' },
    ] },
  ] },
  { id: 'alerts', phase: 'onto', title: 'Alerts and spending limits', lede: 'Where alerts go and how much agents may spend in 24 hours.', questions: [
    { key: 'budget', label: 'Daily limit', type: 'one', options: [
      { id: 'none', name: 'No limit' }, { id: '5', name: '$5' }, { id: '20', name: '$20', rec: true }, { id: '50', name: '$50' },
    ] },
  ] },
  {
    id: 'plan',
    phase: 'core',
    title: 'Review and apply',
    lede: 'Everything that will be written. Nothing is written yet.',
    questions: [],
  },
]

// What each screen is for, where its data comes from, and the open questions on it. The spec page
// lists these. `source` names the command or route the screen would call.
const SPEC = {
  home: {
    phase: 'core',
    purpose: 'The focused project at a glance: counts per kind, what waits for review, problems, the doors.',
    source: 'sdlc <kind> list --output json per kind; entities validate; mcp and serve-api status',
    questions: ['Is a home page needed in 0.1, or does the app open on the model?'],
  },
  projects: {
    phase: 'core',
    purpose: 'Register a checkout, remove it, pick the focus and the scope.',
    source: 'SDF registry (local, per machine)',
    questions: [
      'Where does the registry live for the sdlc desktop app? It is a machine file, and D-2YHV has no machine file in version 0.',
      'Does 0.1 need several projects at once, or only one?',
    ],
  },
  setup: {
    phase: 'core',
    purpose: 'The desktop wizard. Four sections in 0.1, then a plan, then apply. Later sections come from SDF\'s onboarding mock.',
    source: 'sdlc setup plan --choices <json>; sdlc setup apply',
    questions: [
      'Does the desktop wizard ship in 0.1, or after the terminal wizard (M-J35D says after)?',
      'Does setup make one folder per kind (D-2YHV call 3)?',
    ],
  },
  drift: {
    phase: 'core',
    purpose: 'After setup: what on disk differs from what setup would write.',
    source: 'sdlc setup plan against the current files',
    questions: ['Is drift a 0.1 feature or later?'],
  },
  model: {
    phase: 'core',
    purpose: 'The records of one kind: filter, search, open, create.',
    source: 'sdlc <kind> list --filter --fields --sort',
    questions: ['search is out of 0.1 (D-7QKM call 4). Is a client-side filter enough here?'],
  },
  record: {
    phase: 'core',
    purpose: 'One record: its fields, body, links in and out, and where it came from.',
    source: 'sdlc <kind> get <id>; links in are computed by the app from the list',
    questions: ['related is out of 0.1 (D-7QKM call 4). Does the app compute links in itself?'],
  },
  edit: {
    phase: 'core',
    purpose: 'Create or change a record.',
    source: 'sdlc <kind> create [slug] --title <t> [fields]; sdlc <kind> update <id> --set <json>',
    questions: ['Is there a body editor in 0.1, or only fields?', 'No delete in 0.1 (D-7QKM §2). Is that right for the app too?'],
  },
  graph: {
    phase: 'core',
    purpose: 'The records as a graph: product, drivers, capabilities, and the rest beside them.',
    source: 'all lists; edges from product and related',
    questions: ['Is a graph worth it in 0.1, or is the record page enough?'],
  },
  kinds: {
    phase: 'core',
    purpose: 'The corpus model: each kind, its folder, id prefix, states and sections.',
    source: 'sdlc entities get-schema [type]',
    questions: ['Can a user add a kind from the app, or only by editing the corpus root file?'],
  },
  review: {
    phase: 'core',
    purpose: 'Records an agent wrote over MCP or HTTP wait here for a person. Approve removes the mark.',
    source: 'sdlc review list; sdlc review approve <id...>',
    questions: [
      'What does reject do, with no delete in 0.1? Options: leave it marked, set a state, or delete the file.',
      'Can a person approve from the app over HTTP? D-7QKM makes review approve cli-only.',
    ],
  },
  check: {
    phase: 'core',
    purpose: 'Problems in the config and the records, each with a link to fix it.',
    source: 'sdlc config validate; sdlc entities validate',
    questions: ['Run on every change, or on a button?'],
  },
  doors: {
    phase: 'core',
    purpose: 'The MCP server, the HTTP server and the static site: on or off, who calls them, what they did.',
    source: 'sdlc mcp start, mcp register, serve-api; a call log',
    questions: ['Does sdlc keep a call log at all? Nothing in D-7QKM says so.', 'Is the static site in 0.1? The roadmap lists it as a door.'],
  },
  agents: {
    phase: 'core',
    purpose: 'Install the sdlc-model skill and register MCP for each coding agent found.',
    source: 'files written by setup; sdlc mcp register',
    questions: [],
  },
  settings: {
    phase: 'core',
    purpose: 'Theme, token, sharing on the network, where the sdlc CLI is.',
    source: 'app settings (machine)',
    questions: [],
  },
  tasks: { phase: 'onto', purpose: 'Tasks of the focused project, as a list or a board.', source: 'sdlc task list', questions: ['Do tasks become a kind in sdlc core later, or stay in Ontological?'] },
  task: { phase: 'onto', purpose: 'One task: its state, milestone, capability, PR, lease and runs.', source: 'sdlc task get', questions: [] },
  milestones: { phase: 'onto', purpose: 'Milestones and how far along each is.', source: 'sdlc milestone list', questions: [] },
  roadmap: { phase: 'onto', purpose: 'The roadmap\'s phases and their milestones.', source: 'sdlc roadmap get', questions: [] },
  notes: { phase: 'onto', purpose: 'Notes rendered as pages.', source: 'note read API (M-YX34)', questions: [] },
  work: { phase: 'onto', purpose: 'What is moving now: tasks in progress, open PRs with a verdict, leases, worktrees.', source: '/api/state on the dashboard server', questions: [] },
  dispatch: { phase: 'onto', purpose: 'The frontier of ready tasks and the graph of what blocks what.', source: '/api/state', questions: [] },
  sessions: { phase: 'onto', purpose: 'Recorded coding-agent sessions per worktree. Resume one in a terminal.', source: '/api/sessions', questions: [] },
  skills: { phase: 'onto', purpose: 'Skills available to agents in this project.', source: 'Agent Pants vault', questions: ['The sdlc-model skill is core. Does the skills list belong in core too?'] },
  control: { phase: 'onto', purpose: 'Bounded actions with a dry run, and the log of what ran.', source: 'SDF actions through sdlc_cli.rs', questions: [] },
  activity: { phase: 'onto', purpose: 'Runs: which agent, which model, how long, what it cost.', source: 'run journal', questions: [] },
  workspace: { phase: 'next', purpose: 'Repositories and the planning roots inside each, as one tree. Links across repos.', source: 'M-011K, M-UVX0, M-ZLTF', questions: ['How does a corpus in one repo name a record in another?'] },
  modules: { phase: 'next', purpose: 'The module graph: packages and services, grouped by control unit, across repos.', source: 'sdlc module graph --output json (M-D2I1)', questions: [] },
  code: { phase: 'later', purpose: 'Files, symbols and call edges, including calls into another repo.', source: 'not designed', questions: ['Which languages first?'] },
  spec: { phase: 'core', purpose: 'This page: every screen, its phase, its source and its open questions, with your notes.', source: 'the mockup itself', questions: [] },
}
