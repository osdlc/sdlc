# Mockup: SDF, every screen

A non-working mockup of SDF, the operator app, used to decide what the app should do and which
parts belong in the first release of `sdlc`. Open `index.html` in a browser. No build or server is
needed.

All data is made up and held in memory. Clicks, forms, approvals and setup change it, and a reload
resets it. The example project is Trailhead, from the 0.1 mockup
([#4](https://github.com/osdlc/sdlc/pull/4)), plus a second repo (`trailhead-tiles`) and a third
project that has not been set up (`field-notes`).

## How to use it

| To | Do |
| --- | --- |
| See only the 0.1 screens | `0.1` in the titlebar, or press `f` |
| Read what a screen is for, its data source and its open questions | `Spec notes`, or press `n` |
| Write your own notes on a screen | Type in the spec notes drawer. Notes stay in this browser (localStorage) |
| Get every screen, question and note as one markdown table | The `Spec` page, then `Copy spec and notes as markdown` |
| See what a change would run | The bar at the bottom. Every change is logged as the `sdlc` command it stands for |
| Move between screens | `[` and `]`. `/` jumps to an id |

## Screens

| Area | Screens | Phase |
| --- | --- | --- |
| Project | Home, Projects (register, remove, focus, scope), Setup wizard, Drift | 0.1 |
| Model | A list per kind, record page, create and edit, graph, kinds | 0.1 |
| Keep it right | Review (agent writes marked `need_human_review`), Check | 0.1 |
| Connect | Doors (MCP, HTTP, site), Coding agents (skill, MCP registration) | 0.1 |
| Planning | Tasks (board and list), task, milestones, roadmap, notes | Ontological |
| Work | Active work (PRs, leases, worktrees), Dispatch | Ontological |
| Agents | Sessions, Skills, Control, Activity | Ontological |
| Structure | Repos and roots, Module graph | Phase 2-3 |
| Structure | Code graph | Phase 4-5 |

"Ontological" means the screen stays in the wrapper in `sksizer/dev` and is not part of `sdlc`
core. The Spec page lists every screen with its phase, data source and open questions.

## Where it comes from

- The screens of SDF today: `solutions/ontological/desktop/src-nuxt/app/pages` in `sksizer/dev`.
- The setup wizard: the four 0.1 sections from [#4](https://github.com/osdlc/sdlc/pull/4), plus
  six sections of SDF's onboarding mock (`components/onboarding/` there), shown with
  `show Ontological's sections`.
- The commands, tool names and review rules: D-7QKM in
  [#6](https://github.com/osdlc/sdlc/pull/6). The mockup follows its proposed shapes, which are not
  ruled yet.
- The colours: SDF's theme tokens (`assets/css/d-tokens.css`).

## Not real

- State lists other than the decision's are placeholders. The profile is the source.
- The call log on Doors, `sdlc site build`, and a reject action in Review are not in any decision.
  Each is an open question on its screen.
- Planning, work and agent screens show Trailhead's example data whatever project is in focus.

## Files

| File | Holds |
| --- | --- |
| `index.html` | The shell and the styles |
| `data.js` | The seed data, the setup steps, and `SPEC`: each screen's phase, purpose, source and questions |
| `app.js` | The store, the router, the titlebar, the nav, the notes drawer and the command log |
| `views-core.js` | The 0.1 screens |
| `views-ontological.js` | Planning, work and agent screens |
| `views-structure.js` | Repos and roots, module graph, code graph |
