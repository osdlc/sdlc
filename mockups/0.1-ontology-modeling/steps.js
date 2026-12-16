// The steps of the mockup, as data. index.html renders them; nothing here runs `sdlc`.
//
// A step has:
//   title, lede   what the user does and why
//   term          terminal lines, each [kind, text, answer?]:
//                 c command, o output, k ok, e error, w warning, d dim, q wizard question,
//                 h wizard section heading, b blank
//   files         files written or changed in this step: path -> content
//   focus         the file the viewer opens on
//   nodes         records added to the model: { id, kind, title, state, x?, y?, review?, kit? }.
//                 A principle, term or decision has no place of its own: the page stacks them by kind.
//   set           changes to records that exist: id -> { state?, review? }
//   edges         links added: { from, to, type } where type is product, related or parent

const FM = (fields) => '---\n' + fields.join('\n') + '\n---\n'
const record = (fields, title, text) => FM(fields) + '\n# ' + title + '\n\n' + text + '\n'
const P = 'sdlc/entities/'

// ---- The starter kit ------------------------------------------------------------------------
// What `sdlc setup` copies into a new corpus. The principles and three of the terms are from the
// `base` and `sdlc-terms` kits of sdlc 0.19; `product`, `capability` and `term` are new here.

const KIT = [
  {
    key: 'starter/small-reviewable-changes',
    kind: 'principle',
    id: 'P-0QF2',
    title: 'Prefer small reviewable changes',
    summary: 'Split work into changes a reviewer can hold in their head.',
    statement: 'Make each change cover one concern. Keep it small enough to review in one sitting.',
    why: 'A small change gets a real review. A large one gets a skim.',
  },
  {
    key: 'starter/one-source-of-truth',
    kind: 'principle',
    id: 'P-6WNA',
    title: 'Keep one source of truth',
    summary: 'Every fact lives in one place; everything else derives from it.',
    statement: 'State each fact once. Generate or link to it everywhere else.',
    why: 'Copies drift apart. Then nobody knows which one is right.',
  },
  {
    key: 'starter/write-down-why',
    kind: 'principle',
    id: 'P-B3K8',
    title: 'Write down why, not only what',
    summary: 'Record the reason for a choice, not just the choice.',
    statement: 'Capture the reasoning behind a decision where others will find it.',
    why: 'The what is visible in the result. The why is lost unless someone writes it down.',
  },
  { key: 'starter/product', kind: 'term', id: 'TM-1HZD', title: 'Product', definition: 'A thing this project builds and ships.' },
  {
    key: 'starter/driver',
    kind: 'term',
    id: 'TM-5RCV',
    title: 'Driver',
    definition: 'A reason a product exists: a pain point to remove, a use case to enable, or an opportunity to take.',
  },
  { key: 'starter/capability', kind: 'term', id: 'TM-7EJM', title: 'Capability', definition: 'One thing a product does for the people who use it.' },
  { key: 'starter/principle', kind: 'term', id: 'TM-A2UY', title: 'Principle', definition: 'A durable belief that guides choices when no rule applies.' },
  { key: 'starter/term', kind: 'term', id: 'TM-D9PL', title: 'Term', definition: 'One word of the project, and the one thing it means here.' },
  { key: 'starter/decision', kind: 'term', id: 'TM-GX04', title: 'Decision', definition: 'A recorded choice between options, with the reason for it.' },
]

const slug = (title) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
const kitPath = (item) => `${P}${item.kind}s/${item.id}-${slug(item.title)}.md`
const kitFile = (item) => {
  const front = FM([
    `id: ${item.id}`,
    `type: ${item.kind}`,
    `title: ${item.title.includes(',') ? `"${item.title}"` : item.title}`,
    'created: 2026-12-15',
    `state: ${item.kind === 'principle' ? 'open/published' : 'open/active'}`,
    // A principle's tags hold exactly one of the profile's four categories; other tags may sit beside it.
    `tags: [${item.kind === 'principle' ? 'principle/project, ' : ''}kit/starter/v1]`,
    `provenance: "kit:${item.key}@v1"`,
  ])
  if (item.kind === 'term') return `${front}\n# ${item.title}\n\n## Definition\n\n${item.definition} ^summary\n`
  return (
    `${front}\n# ${item.title}\n\n## Summary\n\n- ${item.summary} ^summary\n\n` +
    `## Statement\n\n${item.statement}\n\n## Why\n\n${item.why}\n`
  )
}
const KIT_FILES = Object.fromEntries(KIT.map((item) => [kitPath(item), kitFile(item)]))
const KIT_NODES = KIT.map((item) => ({
  id: item.id,
  kind: item.kind,
  title: item.title,
  state: item.kind === 'principle' ? 'published' : 'active',
  kit: true,
}))

// ---- The project's own files ----------------------------------------------------------------

const SDLC_YAML = `# yaml-language-server: $schema=https://raw.githubusercontent.com/osdlc/sdlc/main/schema/sdlc.schema.json
# The project's sdlc config. The keys are in the sdlc.yaml spec, version 0.
entities: sdlc/entities
`

const SDLC_LOCAL_YAML = `# Yours alone: nothing under sdlc/.local/ is committed.
# The model that drafts records for you. It runs through a tool you already have.
assistant:
  profile: [claude/sonnet]
`

const ROOT_FILE =
  FM([
    'corpus-schema: 0',
    'level: 2',
    'extends:',
    '  sdlc: "@osdlc/corpus-profile-sdlc"',
    'uses: [sdlc/products, sdlc/drivers, sdlc/capabilities, sdlc/principles, sdlc/terms, sdlc/decisions]',
  ]) +
  '\n# Entities\n\nWhat Trailhead is, who it is for and what was decided. The kinds come from the sdlc profile.\n'

const PRODUCT = record(
  [
    'id: PR-7K2M',
    'type: product',
    'title: Trailhead',
    'created: 2026-12-15',
    'state: open/draft',
    'description: An app that plans a day hike from a place, a distance and the weather.',
  ],
  'Trailhead',
  'An app that plans a day hike from a place, a distance and the weather.',
)

const DRIVER_SIGNAL = record(
  [
    'id: DR-3QX9',
    'type: driver',
    'title: No signal on the trail',
    'created: 2026-12-15',
    'state: open/proposed',
    'kind: pain-point',
    'product: "[[PR-7K2M]]"',
  ],
  'No signal on the trail',
  'A hiker loses the route where they need it most: the map stops loading out of range.',
)

const DRIVER_EVENING = record(
  [
    'id: DR-H5WT',
    'type: driver',
    'title: Planning takes an evening',
    'created: 2026-12-15',
    'state: open/proposed',
    'kind: pain-point',
    'product: "[[PR-7K2M]]"',
  ],
  'Planning takes an evening',
  'Picking a route means four tabs: a map, a forecast, a trail report and a parking page.',
)

const capPlan = (state) =>
  record(
    [
      'id: C-8FJA',
      'type: capability',
      'title: Plan a route',
      'created: 2026-12-15',
      'state: ' + state,
      'product: "[[PR-7K2M]]"',
      'related: ["[[DR-H5WT]]"]',
    ],
    'Plan a route',
    'Given a start, a distance and a day, Trailhead proposes a route.',
  )

// What the assistant wrote says where it came from, and waits for a person until one signs off.
const FROM_ASSISTANT = 'provenance: "assistant:claude/sonnet"'
const drafted = (waits) => (waits ? ['need_human_review: true', FROM_ASSISTANT] : [FROM_ASSISTANT])

const capOffline = (waits) =>
  record(
    [
      'id: C-2MRD',
      'type: capability',
      'title: Use a route offline',
      'created: 2026-12-15',
      'state: open/planned',
      'product: "[[PR-7K2M]]"',
      'related: ["[[DR-3QX9]]"]',
      ...drafted(waits),
    ],
    'Use a route offline',
    'A saved route, its map and its notes work with the phone out of range.',
  )

const capTiles = (waits) =>
  record(
    [
      'id: C-V6N0',
      'type: capability',
      'title: Download map tiles',
      'created: 2026-12-15',
      'state: open/planned',
      'product: "[[PR-7K2M]]"',
      'parent_key: "[[C-2MRD]]"',
      ...drafted(waits),
    ],
    'Download map tiles',
    'The map around a saved route is stored on the phone.',
  )

const PRINCIPLE = record(
  ['id: P-4TLE', 'type: principle', 'title: Works with no signal', 'created: 2026-12-15', 'state: open/draft'],
  'Works with no signal',
  'Anything a hiker needs on the trail works with the phone offline.',
)

const TERM = record(
  ['id: TM-9BXC', 'type: term', 'title: Loop', 'created: 2026-12-15', 'state: open/draft'],
  'Loop',
  'A route that ends where it starts.',
)

const DECISION = record(
  ['id: D-K1Y7', 'type: decision', 'title: Store routes as GPX', 'created: 2026-12-15', 'state: open/accepted'],
  'Store routes as GPX',
  'Routes are saved as GPX files, so other apps and devices can read them.',
)

const MCP_JSON = `{
  "mcpServers": {
    "sdlc": { "command": "sdlc", "args": ["mcp", "--read-only"] }
  }
}
`

const STEPS = [
  {
    title: 'Install',
    lede: 'One package from npm, in a repo that already holds some code. Nothing about the product is written down yet.',
    term: [
      ['c', 'npm install -g @osdlc/sdlc'],
      ['o', 'added 1 package in 3s'],
      ['b'],
      ['c', 'sdlc --version'],
      ['o', 'sdlc 0.1.0'],
      ['b'],
      ['c', 'sdlc product list'],
      ['e', 'sdlc: no sdlc/sdlc.yaml here or in any folder above'],
      ['d', '      run `sdlc setup` to start a project'],
    ],
    files: {
      '.gitignore': 'node_modules/\n',
      'README.md': '# trailhead\n\nPlans a day hike.\n',
      'package.json': '{\n  "name": "trailhead",\n  "private": true\n}\n',
      'src/app.ts': "export const name = 'trailhead'\n",
    },
    focus: 'README.md',
  },
  {
    title: 'Set up: connect your project',
    lede: 'The wizard is the one sdlc has today, cut to the four sections that 0.1 needs. The first says where things go. Everything sdlc keeps is in one folder, <code>sdlc/</code>: its config, and the entity documents in <code>sdlc/entities</code>, apart from the docs the repo already has. The questions about the product are new.',
    term: [
      ['c', 'sdlc setup'],
      ['d', 'sdlc 0.1.0. Set up a project in ~/work/trailhead'],
      ['b'],
      ['h', '1 of 4  Connect your project'],
      ['d', 'sdlc keeps everything in one folder, sdlc/. The entity documents go in sdlc/entities.'],
      ['q', 'Keep the entity documents there?', 'yes'],
      ['q', 'What is the product called?', 'Trailhead'],
      ['q', 'Say what it is in one line.', 'An app that plans a day hike from a place, a distance and the weather.'],
    ],
    files: {},
    focus: 'README.md',
  },
  {
    title: 'Set up: the kinds, and a starter kit',
    lede: 'The second section says what a project holds. The third copies a kit of starting records into the corpus, so the model does not begin empty.',
    term: [
      ['h', '2 of 4  What a project holds'],
      ['q', 'Which kinds do you want to start with?', '6 chosen'],
      ['o', '  [x] product      what you build'],
      ['o', '  [x] driver       why it exists'],
      ['o', '  [x] capability   what it does'],
      ['o', '  [x] principle    how you decide'],
      ['o', '  [x] term         the words you use'],
      ['o', '  [x] decision     what you chose, and why'],
      ['b'],
      ['h', '3 of 4  Pick your starting rules'],
      ['q', 'Which starter kits?', 'starter'],
      ['o', '  [x] starter   3 principles and 6 terms, for any project'],
      ['o', '  [ ] ts        principles and terms for TypeScript'],
      ['o', '  [ ] rust      principles and terms for Rust'],
    ],
    files: {},
    focus: 'README.md',
  },
  {
    title: 'Set up: bring your own model',
    lede: 'An assistant can draft records for a person to review. It runs on a model you already have, through a tool that is already signed in. sdlc holds no key and picks no model for you.',
    term: [
      ['h', '4 of 4  An assistant, on your own model'],
      ['d', 'Found on this machine:'],
      ['o', '  (x) claude   Claude Code, signed in'],
      ['o', '  ( ) codex    Codex, signed in'],
      ['o', '  ( ) pi       pi, with a local model: qwen2.5-coder on ollama'],
      ['o', '  ( ) none     write every record by hand'],
      ['q', 'Which one drafts for you?', 'claude'],
      ['q', 'Which model?', 'sonnet'],
      ['b'],
      ['d', "This choice is yours, not the project's. It goes in sdlc/.local/, which is not committed."],
    ],
    files: {},
    focus: 'README.md',
  },
  {
    title: 'Set up: the plan, then the files',
    lede: 'It shows every file it would write and waits. On yes, it writes them on a branch. The product is the first record you made; the kit brings nine more.',
    term: [
      ['d', 'This will write, on a new branch sdlc/setup:'],
      ['o', '  + sdlc/sdlc.yaml'],
      ['o', '  + sdlc/entities/entities.corpus-schema.md'],
      ['o', '  + sdlc/entities/products/PR-7K2M-trailhead.md'],
      ['o', '  + sdlc/entities/principles/     3 from the starter kit'],
      ['o', '  + sdlc/entities/terms/          6 from the starter kit'],
      ['o', '  + sdlc/entities/{drivers,capabilities,decisions}/.gitkeep'],
      ['d', 'and, on this machine only:'],
      ['o', '  + sdlc/.local/sdlc.local.yaml'],
      ['o', '  + sdlc/.local/.gitignore        ignores the whole folder, so yours is not touched'],
      ['b'],
      ['q', 'Write these files?', 'yes'],
      ['o', 'wrote: 15 files on branch sdlc/setup, and 2 in sdlc/.local/'],
      ['k', 'ok: entities: 0 capabilities, 0 decisions, 0 drivers, 3 principles, 1 products, 6 terms'],
      ['b'],
      ['d', 'Next: say why the product exists.  sdlc driver create'],
    ],
    files: {
      'sdlc/sdlc.yaml': SDLC_YAML,
      'sdlc/.local/sdlc.local.yaml': SDLC_LOCAL_YAML,
      'sdlc/.local/.gitignore': '# Nothing in this folder is committed. It is safe to delete.\n*\n',
      [P + 'entities.corpus-schema.md']: ROOT_FILE,
      [P + 'products/PR-7K2M-trailhead.md']: PRODUCT,
      ...KIT_FILES,
      [P + 'drivers/.gitkeep']: '',
      [P + 'capabilities/.gitkeep']: '',
      [P + 'decisions/.gitkeep']: '',
    },
    focus: P + 'principles/P-B3K8-write-down-why-not-only-what.md',
    nodes: [{ id: 'PR-7K2M', kind: 'product', title: 'Trailhead', state: 'draft', x: 280, y: 38 }, ...KIT_NODES],
  },
  {
    title: 'sdlc.yaml and its starter spec',
    lede: 'Two small files, both under <code>sdlc/</code>. <code>sdlc.yaml</code> is the project’s and is committed. <code>.local/sdlc.local.yaml</code> is one person’s and is not. The spec says what each key means, what an unknown key does and what a bad value does. <a href="sdlc-yaml/SPEC.md">Read the spec</a>.',
    term: [
      ['c', 'sdlc config check'],
      ['k', 'ok: sdlc/sdlc.yaml: spec version 0, 1 key set'],
      ['k', 'ok: sdlc/.local/sdlc.local.yaml: spec version 0, 1 key set'],
      ['b'],
      ['d', '# a typo in sdlc/sdlc.yaml: "entites: sdlc/entities"'],
      ['c', 'sdlc config check'],
      ['w', 'warning: sdlc/sdlc.yaml: entites: not a key of spec version 0'],
      ['k', 'ok: sdlc/sdlc.yaml: spec version 0, 0 keys set'],
      ['k', 'ok: sdlc/.local/sdlc.local.yaml: spec version 0, 1 key set'],
      ['b'],
      ['d', '# a bad value in sdlc/.local/sdlc.local.yaml: "profile: claude"'],
      ['c', 'sdlc config check'],
      ['k', 'ok: sdlc/sdlc.yaml: spec version 0, 1 key set'],
      ['e', 'sdlc/.local/sdlc.local.yaml: assistant.profile: must be a list of references, such as [claude/sonnet]'],
      ['e', 'sdlc/.local/sdlc.local.yaml: 1 error(s)'],
    ],
    files: {},
    focus: 'sdlc/.local/sdlc.local.yaml',
  },
  {
    title: 'Why: drivers',
    lede: 'A driver is a reason the product exists: a pain point, a use case or an opportunity. Each one names its product. These two are written by hand.',
    term: [
      ['c', 'sdlc driver create "No signal on the trail" --kind pain-point --product PR-7K2M'],
      ['o', 'wrote: drivers/DR-3QX9-no-signal-on-the-trail.md'],
      ['b'],
      ['c', 'sdlc driver create "Planning takes an evening" --kind pain-point --product PR-7K2M'],
      ['o', 'wrote: drivers/DR-H5WT-planning-takes-an-evening.md'],
      ['b'],
      ['c', 'sdlc driver create "Too many apps" --kind annoyance --product PR-7K2M'],
      ['e', 'drivers: kind: must be one of pain-point, use-case, opportunity'],
      ['d', '      nothing was written'],
    ],
    files: {
      [P + 'drivers/DR-3QX9-no-signal-on-the-trail.md']: DRIVER_SIGNAL,
      [P + 'drivers/DR-H5WT-planning-takes-an-evening.md']: DRIVER_EVENING,
    },
    focus: P + 'drivers/DR-3QX9-no-signal-on-the-trail.md',
    nodes: [
      { id: 'DR-H5WT', kind: 'driver', title: 'Planning takes an evening', state: 'proposed', x: 115, y: 120 },
      { id: 'DR-3QX9', kind: 'driver', title: 'No signal on the trail', state: 'proposed', x: 115, y: 180 },
    ],
    edges: [
      { from: 'DR-H5WT', to: 'PR-7K2M', type: 'product' },
      { from: 'DR-3QX9', to: 'PR-7K2M', type: 'product' },
    ],
  },
  {
    title: 'What: capabilities, one by hand and two drafted',
    lede: 'The assistant reads the model so far and proposes capabilities for a driver. Each proposal is checked against the kind’s schema before you see it. You pick which to keep. What it writes is marked as waiting for a person.',
    term: [
      ['c', 'sdlc capability create "Plan a route" --product PR-7K2M --related DR-H5WT'],
      ['o', 'wrote: capabilities/C-8FJA-plan-a-route.md'],
      ['b'],
      ['c', 'sdlc capability draft --for DR-3QX9'],
      ['d', 'assistant: claude/sonnet, through Claude Code on this machine'],
      ['d', 'read: 1 product, 2 drivers, 1 capability, 3 principles, 6 terms, README.md'],
      ['o', '3 proposals, each valid against the capability schema'],
      ['o', '  1  Use a route offline      A saved route, its map and its notes work out of range.'],
      ['o', '  2  Download map tiles       The map around a saved route is stored on the phone.  (part of 1)'],
      ['o', '  3  Share a live position    A contact sees where the hiker is.'],
      ['q', 'Keep which?', '1, 2'],
      ['o', 'wrote: capabilities/C-2MRD-use-a-route-offline.md   needs review'],
      ['o', 'wrote: capabilities/C-V6N0-download-map-tiles.md    needs review'],
    ],
    files: {
      [P + 'capabilities/C-8FJA-plan-a-route.md']: capPlan('open/planned'),
      [P + 'capabilities/C-2MRD-use-a-route-offline.md']: capOffline(true),
      [P + 'capabilities/C-V6N0-download-map-tiles.md']: capTiles(true),
    },
    focus: P + 'capabilities/C-2MRD-use-a-route-offline.md',
    nodes: [
      { id: 'C-8FJA', kind: 'capability', title: 'Plan a route', state: 'planned', x: 445, y: 120 },
      { id: 'C-2MRD', kind: 'capability', title: 'Use a route offline', state: 'planned', x: 445, y: 180, review: true },
      { id: 'C-V6N0', kind: 'capability', title: 'Download map tiles', state: 'planned', x: 445, y: 240, review: true },
    ],
    edges: [
      { from: 'C-8FJA', to: 'PR-7K2M', type: 'product' },
      { from: 'C-2MRD', to: 'PR-7K2M', type: 'product' },
      { from: 'C-V6N0', to: 'PR-7K2M', type: 'product' },
      { from: 'C-8FJA', to: 'DR-H5WT', type: 'related' },
      { from: 'C-2MRD', to: 'DR-3QX9', type: 'related' },
      { from: 'C-V6N0', to: 'C-2MRD', type: 'parent' },
    ],
  },
  {
    title: 'A person signs off',
    lede: 'Nothing a model wrote counts as settled until someone has read it. One command lists what waits, and the same update verb clears the mark. Where the record came from stays in the file.',
    term: [
      ['c', 'sdlc review'],
      ['o', '2 records wait for a person'],
      ['o', '  C-2MRD  Use a route offline    drafted by claude/sonnet'],
      ['o', '  C-V6N0  Download map tiles     drafted by claude/sonnet'],
      ['b'],
      ['c', 'sdlc capability update C-2MRD --reviewed'],
      ['o', 'C-2MRD: need_human_review: true -> removed'],
      ['c', 'sdlc capability update C-V6N0 --reviewed'],
      ['o', 'C-V6N0: need_human_review: true -> removed'],
      ['b'],
      ['c', 'sdlc review'],
      ['k', 'ok: no record waits for a person'],
    ],
    files: {
      [P + 'capabilities/C-2MRD-use-a-route-offline.md']: capOffline(false),
      [P + 'capabilities/C-V6N0-download-map-tiles.md']: capTiles(false),
    },
    focus: P + 'capabilities/C-2MRD-use-a-route-offline.md',
    set: { 'C-2MRD': { review: false }, 'C-V6N0': { review: false } },
  },
  {
    title: 'Your own principle, term and decision',
    lede: 'The kit gave general ones. These three are the project’s own: what it values, what one of its words means, and something already decided.',
    term: [
      ['c', 'sdlc principle create "Works with no signal"'],
      ['o', 'wrote: principles/P-4TLE-works-with-no-signal.md'],
      ['b'],
      ['c', 'sdlc term create "Loop" --description "A route that ends where it starts."'],
      ['o', 'wrote: terms/TM-9BXC-loop.md'],
      ['b'],
      ['c', 'sdlc decision create "Store routes as GPX" --state open/accepted'],
      ['o', 'wrote: decisions/D-K1Y7-store-routes-as-gpx.md'],
    ],
    files: {
      [P + 'principles/P-4TLE-works-with-no-signal.md']: PRINCIPLE,
      [P + 'terms/TM-9BXC-loop.md']: TERM,
      [P + 'decisions/D-K1Y7-store-routes-as-gpx.md']: DECISION,
    },
    focus: P + 'decisions/D-K1Y7-store-routes-as-gpx.md',
    nodes: [
      { id: 'P-4TLE', kind: 'principle', title: 'Works with no signal', state: 'draft' },
      { id: 'TM-9BXC', kind: 'term', title: 'Loop', state: 'draft' },
      { id: 'D-K1Y7', kind: 'decision', title: 'Store routes as GPX', state: 'accepted' },
    ],
  },
  {
    title: 'Check the model',
    lede: 'The records are plain files, so people edit them by hand. One command checks every field and every link, and names the file, the field and the rule.',
    term: [
      ['d', '# someone typed the wrong product id in a capability'],
      ['c', 'sdlc validate'],
      ['e', 'capabilities/C-2MRD-use-a-route-offline.md: product: "PR-7K2N" is not the id of a record of type sdlc/products'],
      ['e', 'entities: 1 error(s)'],
      ['b'],
      ['d', '# fixed'],
      ['c', 'sdlc validate'],
      ['k', 'ok: entities: 3 capabilities, 1 decisions, 2 drivers, 4 principles, 1 products, 7 terms'],
    ],
    files: {},
    focus: P + 'capabilities/C-2MRD-use-a-route-offline.md',
  },
  {
    title: 'Read it, and move a state',
    lede: 'Every kind has the same verbs: create, get, list, update and draft. A state the kind does not list is refused.',
    term: [
      ['c', 'sdlc capability list'],
      ['o', 'C-2MRD  planned   Use a route offline'],
      ['o', 'C-8FJA  planned   Plan a route'],
      ['o', 'C-V6N0  planned   Download map tiles'],
      ['b'],
      ['c', 'sdlc capability update C-8FJA --state open/building'],
      ['o', 'C-8FJA: state: open/planned -> open/building'],
      ['b'],
      ['c', 'sdlc capability update C-8FJA --state open/shipped'],
      ['e', 'C-8FJA: state: must be one of open/planned, open/building, open/verified, closed/retired'],
    ],
    files: { [P + 'capabilities/C-8FJA-plan-a-route.md']: capPlan('open/building') },
    focus: P + 'capabilities/C-8FJA-plan-a-route.md',
    set: { 'C-8FJA': { state: 'building' } },
  },
  {
    title: 'An agent reads the same model',
    lede: 'This is the other direction. The assistant is sdlc asking a model. Here an agent in your own tool asks sdlc: the read commands become MCP tools, so it learns what the product is and does not guess from the code. Writes are not offered.',
    term: [
      ['c', 'sdlc mcp register claude'],
      ['o', 'wrote: .mcp.json'],
      ['o', 'sdlc: 15 tools, all read-only'],
      ['b'],
      ['d', '# what the agent sends, and gets back'],
      ['o', '-> capability_list { "product": "PR-7K2M" }'],
      ['o', '<- { "schemaVersion": 1, "kind": "capabilities", "capabilities": ['],
      ['o', '     { "id": "C-2MRD", "state": "open/planned",  "title": "Use a route offline" },'],
      ['o', '     { "id": "C-8FJA", "state": "open/building", "title": "Plan a route" },'],
      ['o', '     { "id": "C-V6N0", "state": "open/planned",  "title": "Download map tiles" } ] }'],
      ['b'],
      ['c', 'sdlc capability list --json'],
      ['d', '# the same document'],
    ],
    files: { '.mcp.json': MCP_JSON },
    focus: '.mcp.json',
  },
  {
    title: 'All of 0.1',
    lede: 'That is the whole release: a model of the product in files the repo owns, started from a kit, drafted with your own model, checked, and readable by people and agents. Not in 0.1: tasks and milestones, the loop that runs them, checks on code, and the desktop app.',
    term: [
      ['c', 'sdlc --help'],
      ['o', 'sdlc 0.1.0. Model what a product is, in files the repo owns.'],
      ['b'],
      ['o', '  setup        ask about the project and write the first files'],
      ['o', '  product      a thing this project builds and ships'],
      ['o', '  driver       a reason the product exists'],
      ['o', '  capability   one thing the product does'],
      ['o', '  principle    a value the project leans on to decide'],
      ['o', '  term         one word of the project, and what it means'],
      ['o', '  decision     a choice, with its reasons'],
      ['o', '  review       list the records that wait for a person'],
      ['o', '  validate     check every record and every link'],
      ['o', '  config       check sdlc/sdlc.yaml against its spec'],
      ['o', '  mcp          serve the read commands to an agent'],
      ['o', '  serve-api    serve the read commands over local HTTP'],
      ['b'],
      ['d', 'Each kind has create, get, list, update and draft. Every command takes --json.'],
    ],
    files: {},
    focus: 'sdlc/sdlc.yaml',
  },
]

if (typeof module !== 'undefined') module.exports = { STEPS, KIT }
