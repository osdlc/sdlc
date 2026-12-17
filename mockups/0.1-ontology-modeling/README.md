# Mockup: sdlc 0.1, ontology modeling

What the first version of `sdlc` would be, shown as one walk through a made-up project. 0.1 does
one thing: it lets a project model what its product is, in files the repo owns, and lets people,
agents and scripts work on that model through one set of commands. Setup is the wizard `sdlc` has
today, cut down. The model starts from a starter kit. Drafting is a skill that the user's own
coding agent runs.

Nothing here runs `sdlc`. The terminal output is written by hand.

## Open it

Open [index.html](index.html) in a browser. It needs no server. The arrow keys move between steps,
`T` switches the theme, and `#8` at the end of the address opens step 8.

| File                                                     | What                                                                                                  |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [index.html](index.html)                                 | The page: a terminal on the left, the model and the repo on the right                                 |
| [steps.js](steps.js)                                     | The steps as data: the terminal lines, the files written, the records and links                       |
| [kit/starter/](kit/starter/)                             | The starter kit, in the kit format of `sdlc` 0.19                                                     |
| [skill/sdlc-model/SKILL.md](skill/sdlc-model/SKILL.md)   | The skill a coding agent follows to draft records                                                     |
| [write-kit.cjs](write-kit.cjs)                           | Writes `kit/starter/`, `skill/` and `sdlc-yaml/examples/ok-setup.yaml` from `steps.js`, so they agree |
| [sdlc-yaml/SPEC.md](sdlc-yaml/SPEC.md)                   | The starter spec for `sdlc/sdlc.yaml`, version 0                                                      |
| [sdlc-yaml/sdlc.schema.json](sdlc-yaml/sdlc.schema.json) | Its JSON Schema                                                                                       |
| [sdlc-yaml/examples/](sdlc-yaml/examples/)               | Files that must pass, warn or fail                                                                    |

![Step 8: one capability written by hand and two drafted by the user's agent](shots/step-08-light.png)

## The walk

| Step | The user                                | What it shows                                                                              |
| ---- | --------------------------------------- | ------------------------------------------------------------------------------------------ |
| 1    | Installs from npm                       | A command with no project says to run `sdlc setup`                                         |
| 2    | Runs `sdlc setup`: connect              | Where the documents live, and what the product is                                          |
| 3    | Picks the kinds and a kit               | Six kinds. The `starter` kit: 3 principles and 6 terms                                     |
| 4    | Picks a coding agent                    | Agents found on the machine. One gets the skill. Nothing about the machine is saved.       |
| 5    | Agrees to the plan                      | 16 files on a branch. The model starts with 10 records.                                    |
| 6    | Checks the config file                  | The starter spec: a warning for an unknown key, an error for a bad value                   |
| 7    | Adds drivers by hand                    | Why the product exists. A value the kind does not list is refused.                         |
| 8    | Adds a capability, and has two drafted  | `sdlc draft` hands the request to the user's agent, with the skill                         |
| 9    | Signs off the drafts                    | `sdlc review` lists what waits. `sdlc review approve` clears the mark, at a terminal only. |
| 10   | Adds a principle, a term and a decision | The project's own, beside the kit's                                                        |
| 11   | Runs `sdlc validate`                    | A broken link is named by file, field and rule                                             |
| 12   | Lists, and moves a state                | The same four verbs for every kind                                                         |
| 13   | Registers the MCP server                | An agent reads the model and writes to it. What it writes waits for a person.              |
| 14   | Runs `sdlc serve-api`                   | The same commands over local HTTP, with a token                                            |
| 15   | Runs `sdlc --help`                      | The whole of 0.1                                                                           |

## The commands

Each command is declared once, on the `@osdlc/cli-tool` command tree. The command line, the MCP
tools and the HTTP API are three views of that one declaration, all in 0.1.

| Verb     | Does                                                           | Example                                                              |
| -------- | -------------------------------------------------------------- | -------------------------------------------------------------------- |
| `create` | Writes one new record, checked against the kind's schema first | `sdlc driver create "No signal" --kind pain-point --product PR-7K2M` |
| `get`    | Shows one record                                               | `sdlc capability get C-8FJA`                                         |
| `list`   | Lists the records of a kind, with filters on its fields        | `sdlc capability list --product PR-7K2M`                             |
| `update` | Changes fields of one record: its state, title or links        | `sdlc capability update C-8FJA --state open/building`                |

The verbs are the same for all six kinds: `product`, `driver`, `capability`, `principle`, `term`
and `decision`. Each is offered at the command line, over MCP and over HTTP. Beside them:

| Command          | Does                                                       | Over MCP and HTTP |
| ---------------- | ---------------------------------------------------------- | ----------------- |
| `review`         | Lists the records that wait for a person                   | Yes               |
| `review approve` | Signs records off                                          | No                |
| `validate`       | Checks every record and every link                         | Yes               |
| `config check`   | Checks the config file against the spec                    | Yes               |
| `setup`          | The wizard                                                 | No                |
| `draft`          | Hands a request to the user's coding agent, with the skill | No                |
| `skill install`  | Writes the skill for a coding agent                        | No                |

- **These are the mockup's shapes.** The commands record, D-7QKM in
  [#6](https://github.com/osdlc/sdlc/pull/6), proposes the shapes of `sdlc` 0.19 in their place.
  It also holds what does not depend on the shape: no `delete`, the tool names, the HTTP addresses
  and the exit codes.
- **A write by an agent waits for a person.** `create --draft` writes a record with
  `need_human_review: true`, and the skill tells the agent to use it. A record made over MCP is
  marked the same way without the flag, with `provenance: "mcp:<client>"`. `review approve` is
  `cli-only`, so an agent cannot sign off its own work: over HTTP the call answers 403. The
  provenance stays after a person signs off.
- **`--read-only`** on `sdlc mcp` offers the 15 read tools alone.

## The wizard that exists

`sdlc` 0.19 in `sksizer/dev` has a setup wizard: an engine of 17 steps under
`solutions/ontological/lib/services/setup/`, a kit service, and a desktop front end. The mockup
brings over its shape and four of its steps.

| Part                                       | Size                      | In 0.1                                                  |
| ------------------------------------------ | ------------------------- | ------------------------------------------------------- |
| The flow: choices, then a plan, then apply | 2,804 lines without tests | Kept: each step has `PlanSchema`, `plan` and `apply`    |
| Apply on a branch named `sdlc/setup`       |                           | Kept                                                    |
| Step `connect`                             |                           | Kept. The two questions about the product are new.      |
| Step `kinds`                               |                           | Kept, with the six kinds of 0.1                         |
| Step `kits`, and the kit service           | 518 lines without tests   | Kept, with one new kit                                  |
| Step `tools`, "Which AI does what"         |                           | Cut to one question: which coding agent gets the skill  |
| The other 13 steps                         |                           | Later. They set up checks, review, the loop and alerts. |
| Terminal prompts                           | None exist                | New. Today the CLI takes the answers as JSON.           |
| The desktop wizard, in Vue                 | About 5,000 lines         | Later, with the desktop app                             |

The step files import little: a file-system port and zod. The cost is in what the engine around
them imports: 177 files and about 25,000 lines of `sdlc`'s `lib/`. Three joins carry that weight,
and each is replaced, not moved.

| Join in 0.19                                         | In 0.1                                |
| ---------------------------------------------------- | ------------------------------------- |
| The op registry                                      | The `@osdlc/cli-tool` command tree    |
| Writing records and minting ids through `lib/model/` | `newRecord` of `@osdlc/corpus-schema` |
| The 34 config sections of `sdlc.yaml`                | The starter spec: one key             |

## Bring your own model

`sdlc` calls no model, holds no key and has no setting for one. Drafting is a skill: a page of
instructions, [skill/sdlc-model/SKILL.md](skill/sdlc-model/SKILL.md), that the user's own coding
agent follows, using the `sdlc` commands. The model is whichever one that agent runs. This is how
`sdlc` 0.19 already works: its plugin ships skills that shell out to the CLI.

There are two ways in, and one skill behind both.

| Way in                | The user                                                | `sdlc` does                                                      |
| --------------------- | ------------------------------------------------------- | ---------------------------------------------------------------- |
| From inside the agent | Calls the skill: `/sdlc-model capabilities for DR-3QX9` | Nothing new. The agent runs `sdlc` commands.                     |
| From the terminal     | Runs `sdlc draft "capabilities for DR-3QX9"`            | Finds a coding agent on the machine and starts it with the skill |

The libraries for the second way are on npm.

| Part                                 | Library                       |
| ------------------------------------ | ----------------------------- |
| Find the coding agents on a machine  | `@osdlc/detect-harness` 0.9.0 |
| Start one with a prompt, headless    | `@osdlc/agent-call` 0.19.0    |
| Start one as a session a person sees | `@osdlc/agent-seat` 0.16.1    |

The rules the mockup shows:

- The skill is a file in the repo, so everyone on the project gets it. Setup writes it for the
  agents the user picks.
- Nothing about the machine is saved. `sdlc draft` looks for an agent each time, and asks when it
  finds more than one.

## What is real

- The records. The files after steps 5, 7, 8, 9, 10, 13 and 15 validate with `@osdlc/corpus-schema`
  0.9.0 against `@osdlc/corpus-profile-sdlc` 0.2.0.
- The kit's content. The three principles and the terms `driver`, `principle` and `decision` are
  from the `base` and `sdlc-terms` kits of `sdlc` 0.19, shortened. The terms `product`,
  `capability` and `term` are new.
- The marks on a kit record, `provenance: "kit:<key>@v1"` and the tag `kit/<name>/v1`. They are
  what the kit service of 0.19 writes.
- The messages of `sdlc validate` in step 11, and the refusal in step 7. They are the wording
  corpus-schema prints today.
- The MCP and HTTP shapes in steps 13 and 14: tool names, the routes, the loopback address, the
  token, and 403 for a `cli-only` command. They are what `@osdlc/cli-tool` documents.
- The schema for the config file. Each example file gets the result its name says, and the
  `sdlc.yaml` of `sksizer/dev` passes with no warning.

## What it proposes

Calls for the owner that are in no other document yet:

| #   | Proposal                                                                                                           |
| --- | ------------------------------------------------------------------------------------------------------------------ |
| 1   | `sdlc setup` is the wizard of 0.19, cut to four sections. It shows the files and writes on a branch, `sdlc/setup`. |
| 2   | Setup asks what the product is, and writes the product record. No step of 0.19 does.                               |
| 3   | A new kit, `starter`: 3 principles and 6 terms. It is on by default.                                               |

What else the walk shows is decided elsewhere:

| What                                                                   | Where                                                             |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------- |
| The version, 0.1.0                                                     | The design, [#2](https://github.com/osdlc/sdlc/pull/2)            |
| The commands, MCP and HTTP, writes by an agent, review, drafting       | D-7QKM, [#6](https://github.com/osdlc/sdlc/pull/6)                |
| The folder `sdlc/`, `sdlc/.local/`, and how a path is written          | The layout convention, [#5](https://github.com/osdlc/sdlc/pull/5) |
| The config file, unknown and reserved keys, `.gitkeep` in kind folders | D-2YHV, [#6](https://github.com/osdlc/sdlc/pull/6)                |

## What it found

| #   | Finding                                                                                                                        | Effect                                                                                                                                               |
| --- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | The profile has no typed link from a capability to the driver it answers. The mockup uses `related`, a list of plain links.    | The step from why to what is the centre of the model, and nothing checks that the link names a driver. It may need a field of its own.               |
| 2   | The profile makes `related` hold a bare id, `[[DR-3QX9]]`, and corpus-schema warns on a bare id in a field with no `x-ref`.    | A capability with a `related` link cannot be written without a warning, and fails under `--strict`. The profile or the validator has to change.      |
| 3   | Two kit items of 0.19, a principle and a term, were given an id and nothing else. Both validate against the published profile. | Kit content moves over as it is.                                                                                                                     |
| 4   | The `base` kit of 0.19 holds 5 standards among its 13 items, and `sdlc-terms` defines milestone, standard and task.            | Neither kit fits six kinds. 0.1 needs a kit of its own, or `base` without its standards.                                                             |
| 5   | When a principle has tags, exactly one must be a category the profile lists, such as `principle/project`.                      | A kit principle carries its category, and the kit tag sits beside it.                                                                                |
| 6   | corpus-schema 0.9.0 leaves a chosen kind out, in silence, when its folder is missing: `validate` passes, and `--strict` too.   | Setup makes the folders, or the first `create` does. See finding 7 of prototype 1, [#3](https://github.com/osdlc/sdlc/pull/3), and call 3 of D-2YHV. |

How the layout of `sdlc` 0.19 differs is in the layout convention, [#5](https://github.com/osdlc/sdlc/pull/5).

## What it fakes

- Every `sdlc` command and its output, except the wording named above.
- The agents found in step 4, and the three proposals in step 8. No agent was run, and the skill
  was not tried in one.
- Where a skill goes for a coding agent other than Claude Code. That was not looked up.
- The ids. They are in the form the tool mints, picked by hand.
- The count of 27 MCP tools: `create`, `get`, `list` and `update` for six kinds, `review`,
  `validate` and `config check`.
- The port and the token in step 14, and the shape of the `/schema` answer.
- That a write over MCP is marked for review. `@osdlc/cli-tool` does not do that; `sdlc` would.
- The schema address in the first line of `sdlc/sdlc.yaml`. No file is there yet.
