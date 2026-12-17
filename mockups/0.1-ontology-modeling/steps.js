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
/** What a kit record of each kind starts with. A principle's tags hold exactly one of the profile's four categories; other tags may sit beside it. */
const KIT_KIND = {
  principle: { state: 'published', tags: ['principle/project'], placeholder: 'P-0000' },
  term: { state: 'active', tags: [], placeholder: 'TM-0000' },
}
/** One kit record: as setup writes it into a project, or, with `installed` false, as the kit holds it, with a placeholder id and no kit marks. */
const kitRecord = (item, installed) => {
  const kind = KIT_KIND[item.kind]
  const tags = installed ? [...kind.tags, 'kit/starter/v1'] : kind.tags
  const front = FM([
    `id: ${installed ? item.id : kind.placeholder}`,
    `type: ${item.kind}`,
    `title: ${item.title.includes(',') ? `"${item.title}"` : item.title}`,
    'created: 2026-12-15',
    `state: open/${kind.state}`,
    ...(tags.length ? [`tags: [${tags.join(', ')}]`] : []),
    ...(installed ? [`provenance: "kit:${item.key}@v1"`] : []),
  ])
  if (item.kind === 'term') return `${front}\n# ${item.title}\n\n## Definition\n\n${item.definition} ^summary\n`
  return (
    `${front}\n# ${item.title}\n\n## Summary\n\n- ${item.summary} ^summary\n\n` +
    `## Statement\n\n${item.statement}\n\n## Why\n\n${item.why}\n`
  )
}
const KIT_FILES = Object.fromEntries(KIT.map((item) => [kitPath(item), kitRecord(item, true)]))
const KIT_NODES = KIT.map((item) => ({
  id: item.id,
  kind: item.kind,
  title: item.title,
  state: KIT_KIND[item.kind].state,
  kit: true,
}))

// ---- The project's own files ----------------------------------------------------------------

const SDLC_YAML = `# yaml-language-server: $schema=https://raw.githubusercontent.com/osdlc/sdlc/main/schema/sdlc.schema.json
# The project's sdlc config. The keys are in the sdlc.yaml spec, version 0.
entities: sdlc/entities
`

const SKILL_PATH = '.claude/skills/sdlc-model/SKILL.md'
const SKILL = `---
name: sdlc-model
description: Draft records for a product model kept with sdlc (drivers, capabilities, principles, terms, decisions) from what the repo and the user say, and write them as drafts for a person to review. Use when the user asks to model the product, to propose drivers or capabilities, or to record a decision.
---

# Model a product with sdlc

You propose records, the user picks, and \`sdlc\` checks and writes them. Never edit a file under
\`sdlc/entities/\` by hand.

## Steps

1. Read the model. Run \`sdlc product list --json\`, then \`sdlc <kind> list --json\` for each kind
   the request touches. Read \`README.md\` and the code only as far as the request needs.
2. Read the kind's fields: \`sdlc <kind> create --help\`.
3. Propose at most five records. Give each a title, one sentence, and its links. Use the project's
   own words: \`sdlc term list\`. Leave out a record that repeats one in the model.
4. Ask the user which to keep. Write nothing before they answer.
5. Write each one they keep:
   \`sdlc <kind> create "<title>" <one flag per link> --draft --provenance skill:sdlc-model\`.
   \`--draft\` marks the record as waiting for a person.
6. If \`sdlc\` refuses a record, fix the field it names and try once more. If it refuses again,
   show the user the message.
7. Run \`sdlc validate\`. Report the ids you wrote, and say they wait in \`sdlc review\`.

## Rules

- A driver is a reason the product exists, not a feature. A capability is one thing the product
  does, said from the side of the person who uses it.
- Link every capability to its product and to the driver it answers.
- Do not change a record's state unless asked.
- Never run \`sdlc review approve\`. Signing off is the user's.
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

// What an agent wrote says where it came from, and waits for a person until one signs off.
const FROM_SKILL = 'provenance: "skill:sdlc-model"'
const drafted = (waits) => (waits ? ['need_human_review: true', FROM_SKILL] : [FROM_SKILL])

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

const AGENT_DECISION = record(
  [
    'id: D-R8WQ',
    'type: decision',
    'title: Cache map tiles in SQLite',
    'created: 2026-12-15',
    'state: open/proposed',
    'need_human_review: true',
    'provenance: "mcp:claude-code"',
  ],
  'Cache map tiles in SQLite',
  'Downloaded tiles are kept in one SQLite file on the phone, so the map of a route is removed in one step.',
)

const MCP_JSON = `{
  "mcpServers": {
    "sdlc": { "command": "sdlc", "args": ["mcp"] }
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
    lede: 'sdlc calls no model and holds no key. Drafting is a skill: a page of instructions that your own coding agent follows, using the sdlc commands. So the model is whichever one your agent runs.',
    term: [
      ['h', '4 of 4  Your coding agent'],
      ['d', 'Found on this machine:'],
      ['o', '  [x] claude   Claude Code'],
      ['o', '  [ ] codex    Codex'],
      ['o', '  [ ] pi       pi, with a local model'],
      ['q', 'Install the sdlc skill for which?', 'claude'],
      ['b'],
      ['d', 'The skill is a file in the repo, so everyone on the project gets it.'],
      ['d', 'Nothing about this machine is saved.'],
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
      ['o', '  + .claude/skills/sdlc-model/SKILL.md'],
      ['b'],
      ['q', 'Write these files?', 'yes'],
      ['o', 'wrote: 16 files on branch sdlc/setup'],
      ['k', 'ok: entities: 0 capabilities, 0 decisions, 0 drivers, 3 principles, 1 products, 6 terms'],
      ['b'],
      ['d', 'Next: say why the product exists.  sdlc driver create'],
    ],
    files: {
      'sdlc/sdlc.yaml': SDLC_YAML,
      [SKILL_PATH]: SKILL,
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
    lede: 'One small file, <code>sdlc/sdlc.yaml</code>, committed with the rest. The spec says what each key means, what an unknown key does and what a bad value does. <a href="sdlc-yaml/SPEC.md">Read the spec</a>.',
    term: [
      ['c', 'sdlc config check'],
      ['k', 'ok: sdlc/sdlc.yaml: spec version 0, 1 key set'],
      ['b'],
      ['d', '# a typo: "entites: sdlc/entities"'],
      ['c', 'sdlc config check'],
      ['w', 'warning: sdlc/sdlc.yaml: entites: not a key of spec version 0'],
      ['k', 'ok: sdlc/sdlc.yaml: spec version 0, 0 keys set'],
      ['b'],
      ['d', '# a path on one machine: "entities: ~/notes/entities"'],
      ['c', 'sdlc config check'],
      ['e', 'sdlc/sdlc.yaml: entities: must be a path from the project root, inside the project'],
      ['e', 'sdlc/sdlc.yaml: 1 error(s)'],
    ],
    files: {},
    focus: 'sdlc/sdlc.yaml',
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
    lede: 'Drafting goes to your own coding agent. <code>sdlc draft</code> starts it with the skill, or you call the skill from inside it. The agent reads the model, proposes, and writes what you keep through the same commands, marked as waiting for a person.',
    term: [
      ['c', 'sdlc capability create "Plan a route" --product PR-7K2M --related DR-H5WT'],
      ['o', 'wrote: capabilities/C-8FJA-plan-a-route.md'],
      ['b'],
      ['c', 'sdlc draft "capabilities for DR-3QX9"'],
      ['d', 'harness: claude, found on this machine. skill: sdlc-model'],
      ['d', 'ran: sdlc driver get DR-3QX9, sdlc capability list, sdlc term list'],
      ['o', '  1  Use a route offline      A saved route, its map and its notes work out of range.'],
      ['o', '  2  Download map tiles       The map around a saved route is stored on the phone.  (part of 1)'],
      ['o', '  3  Share a live position    A contact sees where the hiker is.'],
      ['q', 'Keep which?', '1, 2'],
      ['d', 'ran: sdlc capability create "Use a route offline" --product PR-7K2M --related DR-3QX9 --draft ...'],
      ['o', 'wrote: capabilities/C-2MRD-use-a-route-offline.md   needs review'],
      ['o', 'wrote: capabilities/C-V6N0-download-map-tiles.md    needs review'],
      ['b'],
      ['d', '# the same from inside Claude Code:  /sdlc-model capabilities for DR-3QX9'],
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
    lede: 'Nothing a model wrote counts as settled until someone has read it. One command lists what waits and signs it off. It runs at a terminal only: it is not offered to an agent or over HTTP. Where the record came from stays in the file.',
    term: [
      ['c', 'sdlc review'],
      ['o', '2 records wait for a person'],
      ['o', '  C-2MRD  Use a route offline    from skill:sdlc-model'],
      ['o', '  C-V6N0  Download map tiles     from skill:sdlc-model'],
      ['b'],
      ['c', 'sdlc review approve C-2MRD C-V6N0'],
      ['o', 'C-2MRD: need_human_review: true -> removed'],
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
    set: { 'C-8FJA': { state: 'building' } },
  },
  {
    title: 'An agent works on the same model',
    lede: 'Each command is declared once, so the same verbs are MCP tools from the start. An agent in your own tool reads what the product is and does not guess from the code. It writes too, and what it writes waits for a person. Signing off is not a tool.',
    term: [
      ['c', 'sdlc mcp register claude'],
      ['o', 'wrote: .mcp.json'],
      ['o', 'sdlc: 27 tools: 15 read, 12 write'],
      ['d', '      add --read-only to offer the 15 alone'],
      ['b'],
      ['d', '# the agent reads'],
      ['o', '-> capability_list { "product": "PR-7K2M" }'],
      ['o', '<- { "schemaVersion": 1, "kind": "capabilities", "capabilities": [ 3 records ] }'],
      ['b'],
      ['d', '# the agent records a choice it made while building'],
      ['o', '-> decision_create { "title": "Cache map tiles in SQLite", "state": "open/proposed" }'],
      ['o', '<- { "schemaVersion": 1, "kind": "decision", "id": "D-R8WQ",'],
      ['o', '     "path": "sdlc/entities/decisions/D-R8WQ-cache-map-tiles-in-sqlite.md",'],
      ['o', '     "need_human_review": true }'],
      ['b'],
      ['c', 'sdlc review'],
      ['o', '1 record waits for a person'],
      ['o', '  D-R8WQ  Cache map tiles in SQLite    written by claude-code, over MCP'],
    ],
    files: {
      '.mcp.json': MCP_JSON,
      [P + 'decisions/D-R8WQ-cache-map-tiles-in-sqlite.md']: AGENT_DECISION,
    },
    focus: P + 'decisions/D-R8WQ-cache-map-tiles-in-sqlite.md',
    nodes: [{ id: 'D-R8WQ', kind: 'decision', title: 'Cache map tiles in SQLite', state: 'proposed', review: true }],
  },
  {
    title: 'The same commands over HTTP',
    lede: 'A script or an app calls the same commands over HTTP, also from the start. There is one address for each command, not one for each record. The server listens on this machine only, and every call needs the token it prints.',
    term: [
      ['c', 'sdlc serve-api'],
      ['o', 'sdlc: 27 commands at http://127.0.0.1:4127'],
      ['o', 'token: 5f0c91d2...e2a9, made for this run'],
      ['b'],
      ['d', '# in another terminal, with API and AUTH set from those two lines'],
      ['c', 'curl -s $API/commands/capability/list -H "$AUTH" --json \'{"product":"PR-7K2M"}\''],
      ['o', '{ "schemaVersion": 1, "kind": "capabilities", "capabilities": [ 3 records ] }'],
      ['d', '# the same document as `sdlc capability list --json`'],
      ['b'],
      ['c', 'curl -s $API/schema -H "$AUTH"'],
      ['o', '{ "commands": [ 27 commands, each with its arguments and its output schema ] }'],
      ['b'],
      ['d', '# signing off is for a person at a terminal'],
      ['c', 'curl -s -o /dev/null -w "%{http_code}" $API/commands/review/approve -H "$AUTH" --json \'{}\''],
      ['e', '403'],
    ],
    files: {},
    focus: '.mcp.json',
  },
  {
    title: 'All of 0.1',
    lede: 'That is the whole release: a model of the product in files the repo owns, started from a kit, drafted by your own coding agent, checked, and open to people, agents and scripts through one set of commands. Not in 0.1: tasks and milestones, the loop that runs them, checks on code, and the desktop app.',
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
      ['o', '  draft        hand a request to your coding agent, with the sdlc skill'],
      ['o', '  skill        install the sdlc skill for a coding agent'],
      ['o', '  review       list the records that wait for a person, and sign them off'],
      ['o', '  validate     check every record and every link'],
      ['o', '  config       check sdlc/sdlc.yaml against its spec'],
      ['o', '  mcp          serve the commands to an agent, as MCP tools'],
      ['o', '  serve-api    serve the commands over local HTTP'],
      ['b'],
      ['d', 'Each kind has create, get, list and update. Every command takes --json.'],
      ['d', 'setup, draft, skill and review approve run at a terminal only.'],
    ],
    files: {},
    focus: 'sdlc/sdlc.yaml',
  },
]

if (typeof module !== 'undefined') module.exports = { STEPS, KIT, SKILL, SDLC_YAML, kitRecord }
