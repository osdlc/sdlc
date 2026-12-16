// The steps of the mockup, as data. index.html renders them; nothing here runs `sdlc`.
//
// A step has:
//   title, lede   what the user does and why
//   term          terminal lines, each [kind, text, answer?]:
//                 c command, o output, k ok, e error, w warning, d dim, q wizard question, b blank
//   files         files written or changed in this step: path -> content
//   focus         the file the viewer opens on
//   nodes         records added to the model: { id, kind, title, state, x, y }
//   set           state changes to records that exist: id -> state
//   edges         links added: { from, to, type } where type is product, related or parent

const FM = (fields) => '---\n' + fields.join('\n') + '\n---\n'
const record = (fields, title, text) => FM(fields) + '\n# ' + title + '\n\n' + text + '\n'

const SDLC_YAML = `# yaml-language-server: $schema=https://raw.githubusercontent.com/osdlc/sdlc/main/schema/sdlc.schema.json
# Marks this folder as an sdlc project. The keys are in the sdlc.yaml spec, version 0.
corpus: docs/planning
`

const ROOT_FILE =
  FM([
    'corpus-schema: 0',
    'level: 2',
    'extends:',
    '  sdlc: "@osdlc/corpus-profile-sdlc"',
    'uses: [sdlc/products, sdlc/drivers, sdlc/capabilities, sdlc/principles, sdlc/terms, sdlc/decisions]',
  ]) +
  '\n# Planning\n\nWhat Trailhead is, who it is for and what was decided. The kinds come from the sdlc profile.\n'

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

const CAP_OFFLINE = record(
  [
    'id: C-2MRD',
    'type: capability',
    'title: Use a route offline',
    'created: 2026-12-15',
    'state: open/planned',
    'product: "[[PR-7K2M]]"',
    'related: ["[[DR-3QX9]]"]',
  ],
  'Use a route offline',
  'A saved route, its map and its notes work with the phone out of range.',
)

const CAP_TILES = record(
  [
    'id: C-V6N0',
    'type: capability',
    'title: Download map tiles',
    'created: 2026-12-15',
    'state: open/planned',
    'product: "[[PR-7K2M]]"',
    'parent_key: "[[C-2MRD]]"',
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

const P = 'docs/planning/'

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
      ['e', 'sdlc: no sdlc.yaml here or in any folder above'],
      ['d', '      run `sdlc setup` to start a project'],
    ],
    files: {
      'README.md': '# trailhead\n\nPlans a day hike.\n',
      'package.json': '{\n  "name": "trailhead",\n  "private": true\n}\n',
      'src/app.ts': "export const name = 'trailhead'\n",
    },
    focus: 'README.md',
  },
  {
    title: 'Set up: three questions',
    lede: 'The wizard asks what the product is and which kinds of record to start with. It writes nothing yet.',
    term: [
      ['c', 'sdlc setup'],
      ['d', 'sdlc 0.1.0. Set up a project in /work/trailhead'],
      ['b'],
      ['q', 'What is the product called?', 'Trailhead'],
      ['q', 'Say what it is in one line.', 'An app that plans a day hike from a place, a distance and the weather.'],
      ['q', 'Which kinds do you want to start with?', '6 chosen'],
      ['o', '  [x] product      what you build'],
      ['o', '  [x] driver       why it exists'],
      ['o', '  [x] capability   what it does'],
      ['o', '  [x] principle    how you decide'],
      ['o', '  [x] term         the words you use'],
      ['o', '  [x] decision     what you chose, and why'],
    ],
    files: {},
    focus: 'README.md',
  },
  {
    title: 'Set up: the plan, then the files',
    lede: 'It shows every file it would write and waits. On yes, it writes them on a branch. The product is the first record of the model.',
    term: [
      ['d', 'This will write, on a new branch sdlc/setup:'],
      ['o', '  + sdlc.yaml'],
      ['o', '  + docs/planning/planning.corpus-schema.md'],
      ['o', '  + docs/planning/products/PR-7K2M-trailhead.md'],
      ['o', '  + docs/planning/{drivers,capabilities,principles,terms,decisions}/.gitkeep'],
      ['b'],
      ['q', 'Write these 8 files?', 'yes'],
      ['o', 'wrote: 8 files on branch sdlc/setup'],
      ['k', 'ok: planning: 0 capabilities, 0 decisions, 0 drivers, 0 principles, 1 products, 0 terms'],
      ['b'],
      ['d', 'Next: say why the product exists.  sdlc driver create'],
    ],
    files: {
      'sdlc.yaml': SDLC_YAML,
      [P + 'planning.corpus-schema.md']: ROOT_FILE,
      [P + 'products/PR-7K2M-trailhead.md']: PRODUCT,
      [P + 'drivers/.gitkeep']: '',
      [P + 'capabilities/.gitkeep']: '',
      [P + 'principles/.gitkeep']: '',
      [P + 'terms/.gitkeep']: '',
      [P + 'decisions/.gitkeep']: '',
    },
    focus: P + 'products/PR-7K2M-trailhead.md',
    nodes: [{ id: 'PR-7K2M', kind: 'product', title: 'Trailhead', state: 'draft', x: 280, y: 38 }],
  },
  {
    title: 'sdlc.yaml and its starter spec',
    lede: 'One file marks the project. In 0.1 it has one key. The spec says what the key means, what an unknown key does and what a bad value does. <a href="sdlc-yaml/SPEC.md">Read the spec</a>.',
    term: [
      ['c', 'sdlc config check'],
      ['k', 'ok: sdlc.yaml: spec version 0, 1 key set'],
      ['b'],
      ['d', '# a typo: "corpse: docs/planning"'],
      ['c', 'sdlc config check'],
      ['w', 'warning: sdlc.yaml: corpse: not a key of spec version 0'],
      ['k', 'ok: sdlc.yaml: spec version 0, 0 keys set'],
      ['b'],
      ['d', '# a bad value: "corpus: /tmp/elsewhere"'],
      ['c', 'sdlc config check'],
      ['e', 'sdlc.yaml: corpus: must be a path inside the project, relative to sdlc.yaml'],
      ['e', 'sdlc.yaml: 1 error(s)'],
    ],
    files: {},
    focus: 'sdlc.yaml',
  },
  {
    title: 'Why: drivers',
    lede: 'A driver is a reason the product exists: a pain point, a use case or an opportunity. Each one names its product.',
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
    title: 'What: capabilities',
    lede: 'A capability is one thing the product does. It names its product, the driver it answers, and a parent when it is part of a larger one.',
    term: [
      ['c', 'sdlc capability create "Plan a route" --product PR-7K2M --related DR-H5WT'],
      ['o', 'wrote: capabilities/C-8FJA-plan-a-route.md'],
      ['b'],
      ['c', 'sdlc capability create "Use a route offline" --product PR-7K2M --related DR-3QX9'],
      ['o', 'wrote: capabilities/C-2MRD-use-a-route-offline.md'],
      ['b'],
      ['c', 'sdlc capability create "Download map tiles" --product PR-7K2M --parent C-2MRD'],
      ['o', 'wrote: capabilities/C-V6N0-download-map-tiles.md'],
    ],
    files: {
      [P + 'capabilities/C-8FJA-plan-a-route.md']: capPlan('open/planned'),
      [P + 'capabilities/C-2MRD-use-a-route-offline.md']: CAP_OFFLINE,
      [P + 'capabilities/C-V6N0-download-map-tiles.md']: CAP_TILES,
    },
    focus: P + 'capabilities/C-2MRD-use-a-route-offline.md',
    nodes: [
      { id: 'C-8FJA', kind: 'capability', title: 'Plan a route', state: 'planned', x: 445, y: 120 },
      { id: 'C-2MRD', kind: 'capability', title: 'Use a route offline', state: 'planned', x: 445, y: 180 },
      { id: 'C-V6N0', kind: 'capability', title: 'Download map tiles', state: 'planned', x: 445, y: 240 },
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
    title: 'How you work: principles, terms, decisions',
    lede: 'The rest of the context an agent needs: what the project values, what its words mean, and what was already decided.',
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
      { id: 'P-4TLE', kind: 'principle', title: 'Works with no signal', state: 'draft', x: 100, y: 305 },
      { id: 'TM-9BXC', kind: 'term', title: 'Loop', state: 'draft', x: 280, y: 305 },
      { id: 'D-K1Y7', kind: 'decision', title: 'Store routes as GPX', state: 'accepted', x: 460, y: 305 },
    ],
  },
  {
    title: 'Check the model',
    lede: 'The records are plain files, so people edit them by hand. One command checks every field and every link, and names the file, the field and the rule.',
    term: [
      ['d', '# someone typed the wrong product id in a capability'],
      ['c', 'sdlc validate'],
      ['e', 'capabilities/C-2MRD-use-a-route-offline.md: product: "PR-7K2N" is not the id of a record of type sdlc/products'],
      ['e', 'planning: 1 error(s)'],
      ['b'],
      ['d', '# fixed'],
      ['c', 'sdlc validate'],
      ['k', 'ok: planning: 3 capabilities, 1 decisions, 2 drivers, 1 principles, 1 products, 1 terms'],
    ],
    files: {},
    focus: P + 'capabilities/C-2MRD-use-a-route-offline.md',
  },
  {
    title: 'Read it, and move a state',
    lede: 'Every kind has the same four verbs: create, get, list and update. A state the kind does not list is refused.',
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
    set: { 'C-8FJA': 'building' },
  },
  {
    title: 'An agent reads the same model',
    lede: 'The commands are declared once. The same read commands become MCP tools, so an agent asks the model what the product is and does not guess from the code. Writes are not offered.',
    term: [
      ['c', 'sdlc mcp register claude'],
      ['o', 'wrote: .mcp.json'],
      ['o', 'sdlc: 14 tools, all read-only'],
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
    lede: 'That is the whole release: a model of the product in files the repo owns, checked, and readable by people and agents. Not in 0.1: tasks and milestones, the loop that runs them, checks on code, and the desktop app.',
    term: [
      ['c', 'sdlc --help'],
      ['o', 'sdlc 0.1.0. Model what a product is, in files the repo owns.'],
      ['b'],
      ['o', '  setup        ask about the product and write the first files'],
      ['o', '  product      a thing this project builds and ships'],
      ['o', '  driver       a reason the product exists'],
      ['o', '  capability   one thing the product does'],
      ['o', '  principle    a value the project leans on to decide'],
      ['o', '  term         one word of the project, and what it means'],
      ['o', '  decision     a choice, with its reasons'],
      ['o', '  validate     check every record and every link'],
      ['o', '  config       check sdlc.yaml against its spec'],
      ['o', '  mcp          serve the read commands to an agent'],
      ['o', '  serve-api    serve the read commands over local HTTP'],
      ['b'],
      ['d', 'Each kind has create, get, list and update. Every command takes --json.'],
    ],
    files: {},
    focus: 'sdlc.yaml',
  },
]

if (typeof module !== 'undefined') module.exports = { STEPS }
