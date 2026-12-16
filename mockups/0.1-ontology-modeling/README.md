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

| File                                                     | What                                                                            |
| -------------------------------------------------------- | ------------------------------------------------------------------------------- |
| [index.html](index.html)                                 | The page: a terminal on the left, the model and the repo on the right           |
| [steps.js](steps.js)                                     | The steps as data: the terminal lines, the files written, the records and links |
| [kit/starter/](kit/starter/)                             | The starter kit, in the kit format of `sdlc` 0.19                               |
| [skill/sdlc-model/SKILL.md](skill/sdlc-model/SKILL.md)   | The skill a coding agent follows to draft records                               |
| [write-kit.cjs](write-kit.cjs)                           | Writes `kit/starter/` and `skill/` from `steps.js`, so they agree               |
| [sdlc-yaml/SPEC.md](sdlc-yaml/SPEC.md)                   | The starter spec for `sdlc/sdlc.yaml`, version 0                                |
| [sdlc-yaml/sdlc.schema.json](sdlc-yaml/sdlc.schema.json) | Its JSON Schema                                                                 |
| [sdlc-yaml/examples/](sdlc-yaml/examples/)               | Files that must pass, warn or fail                                              |

![Step 8: one capability written by hand and two drafted by the user's agent](shots/step-08-light.png)

More: [step 4, bring your own model](shots/step-04-light.png),
[step 5, the files and the kit](shots/step-05-light.png) and
[step 13, an agent over MCP, in the dark theme](shots/step-13-dark.png).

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

| Verb     | Does                                                           | Example                                                              | CLI | MCP | HTTP |
| -------- | -------------------------------------------------------------- | -------------------------------------------------------------------- | --- | --- | ---- |
| `create` | Writes one new record, checked against the kind's schema first | `sdlc driver create "No signal" --kind pain-point --product PR-7K2M` | Yes | Yes | Yes  |
| `get`    | Shows one record                                               | `sdlc capability get C-8FJA`                                         | Yes | Yes | Yes  |
| `list`   | Lists the records of a kind, with filters on its fields        | `sdlc capability list --product PR-7K2M`                             | Yes | Yes | Yes  |
| `update` | Changes fields of one record: its state, title or links        | `sdlc capability update C-8FJA --state open/building`                | Yes | Yes | Yes  |

The verbs are the same for all six kinds: `product`, `driver`, `capability`, `principle`, `term`
and `decision`. Beside them:

| Command          | Does                                                       | CLI | MCP | HTTP |
| ---------------- | ---------------------------------------------------------- | --- | --- | ---- |
| `review`         | Lists the records that wait for a person                   | Yes | Yes | Yes  |
| `review approve` | Signs records off                                          | Yes | No  | No   |
| `validate`       | Checks every record and every link                         | Yes | Yes | Yes  |
| `config check`   | Checks the config file against the spec                    | Yes | Yes | Yes  |
| `setup`          | The wizard                                                 | Yes | No  | No   |
| `draft`          | Hands a request to the user's coding agent, with the skill | Yes | No  | No   |
| `skill install`  | Writes the skill for a coding agent                        | Yes | No  | No   |

- **No `delete`.** A record that no longer holds moves to a closed state, such as
  `closed/retired`. A record made by mistake is removed with git.
- **Left for later, from `sdlc` 0.19:** `search` and `related`, which every kind has there.
- **Tool names** are the command's words joined with `_`: `capability_list`, `decision_create`.
- **HTTP** is one address for each command, `POST /commands/capability/list`, not one for each
  record. `GET /schema` lists the commands. It listens on `127.0.0.1` alone and every call needs
  the token `serve-api` prints.
- **A write by an agent waits for a person.** `create --draft` writes a record with
  `need_human_review: true`, and the skill tells the agent to use it. A record made over MCP is
  marked the same way without the flag, with `provenance: "mcp:<client>"`. `review approve` is
  `cli-only`, so an agent cannot sign off its own work: over HTTP the call answers 403.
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
- The agent writes through `sdlc create --draft`, so a record is checked against its schema before
  it lands, and waits for a person after.
- A person clears the review mark. The provenance stays.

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

Each of these is a call for the owner. The design in `docs/first-release.md` says the same for
some; where they differ, this mockup is the later one.

| #   | Proposal                                                                                                                                                                                                |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | The version is 0.1.0, not 0.19.0. The tool starts its own numbers in this repo.                                                                                                                         |
| 2   | Every kind has four verbs: `create`, `get`, `list`, `update`. `create` takes one flag for each link. There is no `delete`.                                                                              |
| 3   | `sdlc setup` is the wizard of 0.19, cut to four sections. It shows the files and writes on a branch, `sdlc/setup`.                                                                                      |
| 4   | Setup asks what the product is, and writes the product record. No step of 0.19 does.                                                                                                                    |
| 5   | A new kit, `starter`: 3 principles and 6 terms. It is on by default.                                                                                                                                    |
| 6   | Everything `sdlc` keeps in a repo is in one folder, `sdlc/`: the config as `sdlc/sdlc.yaml`, the entity documents in `sdlc/entities`. The key `entities` moves the documents; nothing moves the folder. |
| 7   | `sdlc/.local/` is reserved for what is one person's or one machine's. 0.1 writes nothing there.                                                                                                         |
| 8   | A path in the config is from the project root and stays inside it. An absolute path, or one under `~`, is an error.                                                                                     |
| 9   | Each kind folder gets a `.gitkeep`, since a kind counts only when its folder exists.                                                                                                                    |
| 10  | `sdlc/sdlc.yaml` names the entity folder. The corpus root file names the kinds. Neither file repeats the other.                                                                                         |
| 11  | An unknown key in the config file is a warning. A bad value is an error. A key reserved for a later version passes in silence.                                                                          |
| 12  | Drafting is a skill, `sdlc-model`, run by the user's own coding agent. `sdlc` calls no model and has no setting for one.                                                                                |
| 13  | Setup writes the skill into the repo for the agents the user picks, as `.claude/skills/sdlc-model/SKILL.md` for Claude Code. `sdlc skill install` does the same later.                                  |
| 14  | `sdlc draft "<request>"` starts a coding agent found on the machine, with the skill. It saves no choice.                                                                                                |
| 15  | A record an agent wrote waits for a person: `create --draft` marks it, and so does any write over MCP. `sdlc review` lists what waits. `sdlc review approve` clears it, at a terminal only.             |
| 16  | MCP and the HTTP API work from the start, with the four verbs: 27 commands, 12 of them writes. `--read-only` is a flag, not the default.                                                                |
| 17  | `setup`, `draft`, `skill install` and `review approve` run at a terminal only.                                                                                                                          |

## What it found

| #   | Finding                                                                                                                                                                                       | Effect                                                                                                                                              |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | The profile has no typed link from a capability to the driver it answers. The mockup uses `related`, a list of plain links.                                                                   | The step from why to what is the centre of the model, and nothing checks that the link names a driver. It may need a field of its own.              |
| 2   | The profile makes `related` hold a bare id, `[[DR-3QX9]]`, and corpus-schema warns on a bare id in a field with no `x-ref`.                                                                   | A capability with a `related` link cannot be written without a warning, and fails under `--strict`. The profile or the validator has to change.     |
| 3   | `sdlc` 0.19 keeps its config at the project root, its entity documents in `docs/planning` and its state in `.sdlc/`.                                                                          | The two layouts do not mix, and on the owner's call nothing bridges them: 0.1 reads the new layout alone, and `sksizer/dev` moves in one migration. |
| 4   | `sdlc` 0.19 already keeps one folder under `sdlc/`: its checks, in `sdlc/quality`. Its run-time state is in `.sdlc/`, and three names under that are committed by exception.                  | One folder, `sdlc/`, fits what is there. The state folder becomes `sdlc/.local/`, with no exceptions.                                               |
| 5   | Two kit items of 0.19, a principle and a term, were given an id and nothing else. Both validate against the published profile.                                                                | Kit content moves over as it is.                                                                                                                    |
| 6   | The `base` kit of 0.19 holds 5 standards among its 13 items, and `sdlc-terms` defines milestone, standard and task.                                                                           | Neither kit fits six kinds. 0.1 needs a kit of its own, or `base` without its standards.                                                            |
| 7   | When a principle has tags, exactly one must be a category the profile lists, such as `principle/project`.                                                                                     | A kit principle carries its category, and the kit tag sits beside it.                                                                               |
| 8   | corpus-schema 0.9.0 leaves a chosen kind out, in silence, when its folder is missing: `validate` passes, `--strict` too, and `new` refuses with "no such type". After a `mkdir`, `new` works. | Setup can make the folders, or the first `create` can. See open question 4 of the spec.                                                             |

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
