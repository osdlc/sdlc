// Writes kit/starter/ from the KIT list in steps.js, in the kit format of sdlc 0.19:
// a kit.yaml that lists the items, and one record for each with a placeholder id.
// Also writes skill/sdlc-model/SKILL.md, the skill `sdlc setup` installs for a coding agent.
// Run: node write-kit.cjs
const fs = require('fs')
const path = require('path')
const { KIT, SKILL } = require('./steps.js')

const root = path.join(__dirname, 'kit', 'starter')
const PLACEHOLDER = { principle: 'P-0000', term: 'TM-0000' }
const slug = (item) => item.key.split('/')[1]
const file = (item) => `${item.kind}s/${slug(item)}.md`

const body = (item) =>
  item.kind === 'term'
    ? `# ${item.title}\n\n## Definition\n\n${item.definition} ^summary\n`
    : `# ${item.title}\n\n## Summary\n\n- ${item.summary} ^summary\n\n## Statement\n\n${item.statement}\n\n## Why\n\n${item.why}\n`

const front = (item) =>
  [
    '---',
    `id: ${PLACEHOLDER[item.kind]}`,
    `type: ${item.kind}`,
    `title: ${item.title.includes(',') ? `"${item.title}"` : item.title}`,
    'created: 2026-12-15',
    `state: ${item.kind === 'principle' ? 'open/published' : 'open/active'}`,
    ...(item.kind === 'principle' ? ['tags: [principle/project]'] : []),
    '---',
    '',
  ].join('\n')

const manifest = [
  'kit: starter',
  'version: 1',
  'title: Starter',
  "about: 'Three principles for any project, and the six words sdlc 0.1 uses.'",
  'items:',
  ...KIT.flatMap((item) => [`  - key: ${item.key}`, `    kind: ${item.kind}`, `    file: ${file(item)}`]),
  '',
].join('\n')

fs.rmSync(root, { recursive: true, force: true })
fs.mkdirSync(root, { recursive: true })
fs.writeFileSync(path.join(root, 'kit.yaml'), manifest)
for (const item of KIT) {
  const to = path.join(root, file(item))
  fs.mkdirSync(path.dirname(to), { recursive: true })
  fs.writeFileSync(to, front(item) + '\n' + body(item))
}
console.log(`wrote: kit/starter/kit.yaml and ${KIT.length} items`)

const skillDir = path.join(__dirname, 'skill', 'sdlc-model')
fs.mkdirSync(skillDir, { recursive: true })
fs.writeFileSync(path.join(skillDir, 'SKILL.md'), SKILL)
console.log('wrote: skill/sdlc-model/SKILL.md')
