---
type: decision
id: D-7QKM
title: The commands of sdlc 0.1
created: 2026-12-16
state: open/proposed
related:
  - "[[D-2YHV-sdlc-yaml-spec-version-0]]"
tags:
  - first-release
  - cli
need_human_review: true
---

# The commands of sdlc 0.1

## Summary

- **Keep the shapes `sdlc` has today.** A command is `sdlc <noun> <verb>`. Where `sdlc` 0.19 has
  a command, 0.1 keeps its name, its arguments and its flags. 0.1 adds only what 0.19 lacks.
- **Six kinds, four verbs.** `product`, `driver`, `capability`, `principle`, `term` and
  `decision` each have `create`, `get`, `list` and `update`. There is no `delete`.
- **One declaration, three surfaces.** Each command is declared once on the `@osdlc/cli-tool`
  command tree. The command line, the MCP tools and the HTTP API are generated from it, and all
  three read and write in 0.1.
- **A write by an agent waits for a person.** A record written over MCP or HTTP is marked
  `need_human_review: true`. Clearing the mark is a command-line act.
- **No model call inside `sdlc`.** Drafting is a skill that the user's own coding agent follows.
  It writes through `create`, like anyone else.
- **The mockup differs.** The walk in [#4](https://github.com/osdlc/sdlc/pull/4) was drawn before
  the flags of 0.19 were read. Where the two differ, this record is the later one. The
  differences are listed under [The mockup](#the-mockup).

## Context

0.1 is the first step of moving `sdlc` out of `sksizer/dev`. That tool, `@sdlc/cli` 0.19, already
has a command tree, and three things call it by name: the skills in its plugin, the scripts in
`sksizer/dev`, and later a wrapper there that runs the new core's commands. A command that changes
shape breaks each of them.

What 0.19 has for the six kinds, read from `sdlc <noun> --help` on 2026-12-16:

| Kind                                            | `create` | `get` | `list` | `update` | `search` | `related` |
| ----------------------------------------------- | -------- | ----- | ------ | -------- | -------- | --------- |
| `capability`                                    | Yes      | Yes   | Yes    | Yes      | Yes      | Yes       |
| `term`                                          | Yes      | Yes   | Yes    | No       | Yes      | Yes       |
| `product`, `driver`, `principle` and `decision` | No       | Yes   | Yes    | No       | Yes      | Yes       |

So of the 24 kind commands in this record, 15 exist today and 9 are new: `create` for four kinds
and `update` for five. No kind has `delete`.

## Decision

### 1. The grammar

- A command is `sdlc <noun> <verb>`. A noun is a kind (`capability`) or a part of the tool
  (`config`, `entities`, `review`, `setup`, `mcp`).
- Every command that prints data takes `--json` and `--output text|json|jsonl`. They come from
  `cli-tool`, with `help`, `schema` and `--version`.
- `--project-root <path>` names the project and skips the search for it.
- A command that writes takes `--dry-run`: it reports what it would write and writes nothing.

### 2. The verbs of a kind

| Command                                          | Does                                                                           | In 0.19                 |
| ------------------------------------------------ | ------------------------------------------------------------------------------ | ----------------------- |
| `sdlc <kind> create [slug] --title <t> [fields]` | Mints an id, checks the record against the kind's schema, then writes one file | `capability` and `term` |
| `sdlc <kind> get <id>`                           | Shows one record: its fields, title, path and body                             | All six                 |
| `sdlc <kind> list`                               | Lists the records of the kind                                                  | All six                 |
| `sdlc <kind> update <id> --set <json>`           | Changes fields of one record, checked against the schema before the write      | `capability`            |

The flags, as `capability` has them today:

| Verb     | Flags                                                                                                                                                                              |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `create` | One for each field of the kind: `--state`, `--product`, `--related`, `--tags`, `--need-human-review`, `--provenance` and the rest. A field that holds a list takes the flag again. |
| `get`    | `--fields a,b`                                                                                                                                                                     |
| `list`   | `--filter field=value`, which repeats and takes a trailing `*`. `--fields a,b`, `--sort field[:desc]`, `--limit n`, `--cursor c`.                                                  |
| `update` | `--set '{"state": "open/building"}'`. A `null` removes a field.                                                                                                                    |

- A state the kind does not list is refused. Any listed state may follow any other: 0.1 has no
  rule for moves.
- A record that no longer holds moves to a closed state, such as `closed/retired`. A record made
  by mistake is removed with git.

### 3. The commands beside them

| Command                           | Does                                                                                   | In 0.19                                |
| --------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------- |
| `sdlc entities validate [file…]`  | Checks records and their links. With no file, checks the whole model.                  | Yes, and a file is required there      |
| `sdlc entities get-schema [type]` | Prints the JSON Schema of each kind, or of one                                         | Yes                                    |
| `sdlc config validate`            | Checks `sdlc/sdlc.yaml` against its spec, [D-2YHV](D-2YHV-sdlc-yaml-spec-version-0.md) | Yes                                    |
| `sdlc setup`                      | The wizard, asking at a terminal                                                       | No. New.                               |
| `sdlc setup plan`, `setup apply`  | The same steps with the answers given as JSON in `--choices`                           | Yes                                    |
| `sdlc mcp start`                  | Serves the commands to an agent over stdio. `--read-only` serves the reads alone.      | Yes                                    |
| `sdlc mcp register`               | Writes the entry that points a coding agent at `sdlc mcp start`                        | Yes                                    |
| `sdlc serve-api`                  | Serves the commands over local HTTP                                                    | No. New, and the name is `cli-tool`'s. |
| `sdlc review list`                | Lists the records that wait for a person, across the kinds                             | No. New.                               |
| `sdlc review approve <id…>`       | Clears the mark on the records named                                                   | No. New.                               |

### 4. Where each command is offered

| Command                                    | Reads only | Command line | MCP | HTTP |
| ------------------------------------------ | ---------- | ------------ | --- | ---- |
| `<kind> get`, `<kind> list`                | Yes        | Yes          | Yes | Yes  |
| `<kind> create`, `<kind> update`           | No         | Yes          | Yes | Yes  |
| `entities validate`, `entities get-schema` | Yes        | Yes          | Yes | Yes  |
| `config validate`                          | Yes        | Yes          | Yes | Yes  |
| `review list`                              | Yes        | Yes          | Yes | Yes  |
| `review approve`                           | No         | Yes          | No  | No   |
| `setup`, `setup plan`, `setup apply`       |            | Yes          | No  | No   |
| `mcp start`, `mcp register`, `serve-api`   |            | Yes          | No  | No   |

- That is 28 commands for an agent: 16 reads and 12 writes.
- An MCP tool is named by the command's words joined with `_`: `capability_list`,
  `decision_create`.
- HTTP has one address for each command, `POST /commands/capability/list`, with the flags as a
  JSON body. It is not one address for each record. `GET /schema` lists the commands.
- The HTTP server listens on `127.0.0.1` alone, and each call needs the token `serve-api` prints.
- A server serves one project: the one it was started in. A caller cannot name another.

### 5. Writes by an agent

| Rule                                                                                                     | How                                                             |
| -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| A record created over MCP or HTTP carries `need_human_review: true`.                                     | The command knows which surface called it                       |
| It carries a `provenance` that names the surface, such as `mcp:claude-code`, unless the caller gave one. | The same                                                        |
| A call over MCP or HTTP that would clear `need_human_review` is refused.                                 | `cli-tool` decides who may call a command from the call's input |
| `review approve` is not offered over MCP or HTTP.                                                        | It is declared `cli-only`. Over HTTP the call answers 403.      |
| At the command line, `create --need-human-review --provenance <who>` marks a record the same way.        | The flags `capability create` has today. The skill uses them.   |

The limit of this: a coding agent that has a shell can run `sdlc review approve` itself. The mark
is a record of what a person has looked at. It is not a lock. The skill tells the agent not to
sign off, and git shows who did.

### 6. Exit codes

| Code  | Means                                                                                    |
| ----- | ---------------------------------------------------------------------------------------- |
| 0     | The command did what it was asked                                                        |
| 1     | It failed against what it found: no project, no such record, a record the schema refuses |
| 2     | It cannot run as typed: an unknown flag, a missing argument                              |
| 14    | The config file is invalid. 0.19 uses this code wherever it loads the config.            |
| 22-25 | The failure classes every `cli-tool` program shares                                      |

### 7. Drafting

- `sdlc` calls no model. The skill `sdlc-model` is a page of instructions that the user's coding
  agent follows: read the model, propose records, ask which to keep, write them with `create`.
- `sdlc setup` writes the skill into the repo for the agents the user picks.
- 0.1 has no `sdlc draft` and no `sdlc skill` command. See calls 2 and 3.

### 8. Not in 0.1

| Left out                                                            | In 0.19            |
| ------------------------------------------------------------------- | ------------------ |
| `delete`                                                            | No                 |
| `search`, `related`                                                 | Yes, all six kinds |
| `preview-id`, `open`                                                | Yes, some kinds    |
| `capability coverage`, `graph`, `relations`, `unanchored`           | Yes                |
| `config get`, `set`, `list`, `explain`                              | Yes                |
| `entities migrate`                                                  | Yes                |
| Every other noun: tasks, milestones, the loop, pull requests, hooks | Yes                |

### The mockup

| The mockup shows                     | This record says                           | Why                                                  |
| ------------------------------------ | ------------------------------------------ | ---------------------------------------------------- |
| `capability create "Plan a route"`   | `capability create --title "Plan a route"` | The first argument of `create` is the slug today     |
| `capability update C-8FJA --state …` | `capability update C-8FJA --set '{…}'`     | 0.19's flag. See call 1.                             |
| `capability list --product PR-7K2M`  | `capability list --filter product=…`       | 0.19's flag                                          |
| `sdlc validate`                      | `sdlc entities validate`                   | 0.19's name. It matches the folder, `sdlc/entities`. |
| `sdlc config check`, exit 1          | `sdlc config validate`, exit 14            | 0.19's name and code                                 |
| `sdlc mcp`                           | `sdlc mcp start`                           | 0.19's name                                          |
| `sdlc review`                        | `sdlc review list`                         | A noun, then a verb                                  |
| `create --draft`                     | `create --need-human-review`               | The flag exists today                                |
| `sdlc draft`, `sdlc skill install`   | Neither                                    | Calls 2 and 3                                        |
| 27 tools                             | 28                                         | `entities get-schema` is added                       |

## Why

- **It is an extraction.** The plugin's skills and the scripts in `sksizer/dev` call these
  commands. If the core keeps the shapes, the wrapper in `sksizer/dev` can hand a command to the
  core unchanged, and two tools named `sdlc` do not disagree.
- **0.19's shapes are general.** `--filter field=value` and `--set <json>` work for every field
  of every kind with no code for each. A flag such as `--product` on `list` is code for each kind.
- **One declaration.** Three surfaces written by hand drift apart. `cli-tool` builds the MCP tools
  and the HTTP routes from the command tree, with the same checks on the input.
- **Review belongs to the tool, not the model.** The mark is set by the surface a write came
  through, so it does not depend on an agent choosing to set it.

## Prior art

| System or pattern            | What it does                                                                                                                           | Source                                                                                      | Verdict                                                       |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `sdlc` 0.19 command tree     | `sdlc <noun> <verb>`, with generic verbs for each kind                                                                                 | `sdlc <noun> --help` in `sksizer/dev`, read 2026-12-16                                      | Adopt the names and flags                                     |
| Deterministic tail, LLM head | The verb that writes takes structured flags and calls no model. A skill, or a command that starts an agent, turns free text into flags | `S-0004` and `docs/planning/decisions/sdlc-cli/README.md` in `sksizer/dev`, read 2026-12-16 | Adopt. `create` is the tail and the skill is the head.        |
| `@osdlc/cli-tool` 0.24.1     | A command tree with `help`, `schema`, `--json` and fixed exit codes. MCP and HTTP adapters. A command says who may call it.            | Its README on `main` of `osdlc/osdlc`, read 2026-12-16                                      | Adopt. The adapters are marked experimental and were not run. |

## Options considered

### Option A: 0.19's shapes (chosen)

- For: nothing that calls `sdlc` today changes. The flags are general.
- Against: `--set '{"state": "open/building"}'` is clumsy to type. Call 1 softens it.

### Option B: the mockup's shapes

- For: friendlier at a terminal. The title is the first argument, a state moves with `--state`,
  and `sdlc validate` is one word.
- Against: each differs from 0.19 for no gain an agent or a script feels. The skills and the
  wrapper would need two spellings.

### Option C: the verb first, for every kind

`sdlc create capability …`, `sdlc get C-8FJA`. An id carries its kind, so `get` and `update` need
no kind word.

- For: four commands in place of 24, and four MCP tools.
- Against: each kind has its own fields, so one `create` cannot say in its input schema which
  fields go with which kind. An agent would learn that from an error. It also breaks from 0.19.

## Consequences

- `create` for four kinds and `update` for five are new code, not a move.
- The black-box cases for 0.1 are written against the tables in this record.
- The mockup, its skill and its README change to these shapes once this is ruled.
- The tasks of the first-release milestone in `sksizer/dev` say MCP and HTTP are read-only. They
  change to match.
- An agent sees 28 tools, or 16 with `--read-only`.

## Open questions

Calls for the owner, each with a recommendation.

| #   | Call                                                                               | Recommendation                                                                                        |
| --- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 1   | Does `update` take the field flags of `create`, such as `--state`, beside `--set`? | Yes. It adds to 0.19 and breaks nothing, and moving a state is the most common edit at a terminal.    |
| 2   | Is `sdlc draft "<request>"`, which starts a coding agent with the skill, in 0.1?   | No. The skill alone does the work from inside the agent. `draft` needs agent detection and launching. |
| 3   | Is there an `sdlc skill install`?                                                  | No. Setup writes the skill, and `setup apply` writes it again.                                        |
| 4   | Are `search` and `related` in 0.1? 0.19 has both for all six kinds.                | Later. `list --filter` and `get` are enough for a model of this size.                                 |
| 5   | Does an `update` over MCP put the mark back on a record a person signed off?       | Yes. One rule: a record an agent last wrote waits for a person.                                       |
| 6   | Is a write over HTTP marked like a write over MCP?                                 | Yes. One rule for both adapters. A page with a person at it can earn an exception later.              |
| 7   | Does 0.1 have `config get`, `set`, `list` and `explain`?                           | No. The file has one key.                                                                             |
| 8   | Is there a short form, `sdlc validate`, for `sdlc entities validate`?              | No. One name for one command.                                                                         |
| 9   | Does `review approve` remove `need_human_review`, or set it to `false`?            | Remove it. A record with no mark and a record never marked then look the same.                        |

## Notes

Not checked:

- Neither adapter was run. The MCP and HTTP shapes are from the `cli-tool` README.
- Whether `cli-tool`'s MCP command can be mounted as `mcp start` inside a group. Its README mounts
  it as `mcp`.
- Whether a command can read the MCP client's name, for `provenance`.
- That `term create` takes the same flags as `capability create`. Only `capability` was read.
- Which exit code 0.19's `entities validate` gives for a bad record.
- The cost of `create` and `update` for the kinds that lack them.
