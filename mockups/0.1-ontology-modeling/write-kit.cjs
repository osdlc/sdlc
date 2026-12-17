// Writes kit/starter/ from the KIT list in steps.js, in the kit format of sdlc 0.19:
// a kit.yaml that lists the items, and one record for each with a placeholder id.
// Also writes skill/sdlc-model/SKILL.md, the skill `sdlc setup` installs for a coding agent,
// and sdlc-yaml/examples/ok-setup.yaml, the config file `sdlc setup` writes.
// Run: node write-kit.cjs
const fs = require('fs')
const path = require('path')
const { KIT, SKILL, SDLC_YAML, kitRecord } = require('./steps.js')

const root = path.join(__dirname, 'kit', 'starter')
const slug = (item) => item.key.split('/')[1]
const file = (item) => `${item.kind}s/${slug(item)}.md`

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
  fs.writeFileSync(to, kitRecord(item, false))
}
console.log(`wrote: kit/starter/kit.yaml and ${KIT.length} items`)

const skillDir = path.join(__dirname, 'skill', 'sdlc-model')
fs.mkdirSync(skillDir, { recursive: true })
fs.writeFileSync(path.join(skillDir, 'SKILL.md'), SKILL)
console.log('wrote: skill/sdlc-model/SKILL.md')

fs.writeFileSync(path.join(__dirname, 'sdlc-yaml', 'examples', 'ok-setup.yaml'), SDLC_YAML)
console.log('wrote: sdlc-yaml/examples/ok-setup.yaml')
