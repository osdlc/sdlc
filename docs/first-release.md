# First release: design and steps

|          |                      |
| -------- | -------------------- |
| Status   | Draft, for review    |
| Package  | `@osdlc/sdlc` 0.19.0 |
| Language | TypeScript           |

## Goal

A stranger installs `sdlc` from npm, answers a few questions in the terminal, and ends with a
corpus that describes their product. A person reads it with the CLI. An agent reads it over MCP.

```sh
npm install -g @osdlc/sdlc
cd my-repo
sdlc setup            # asks about the product, shows the files, writes them
sdlc product list
sdlc mcp              # serves the read commands to an agent
```

`sdlc` exists today at 0.18.0 inside a private repo, `sksizer/dev`, and was never published. This
release is the first step of moving it here, one piece at a time. The number 0.19.0 follows 0.18.0
so it reads as the same tool moving to its public home. It makes no compatibility promise.

## Scope

| In                                                                | Out                                                                    |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Six kinds: product, capability, driver, principle, term, decision | Task, milestone, roadmap, backlog, standard, reference, note, friction |
| Create, get, list, validate and change the state of a record      | Rules for which state may follow which                                 |
| A terminal wizard, `sdlc setup`                                   | The desktop app and its wizard                                         |
| CLI, MCP tools and a local HTTP API, from one declaration         | Writes over MCP or HTTP                                                |
| A starter spec for `sdlc.yaml`                                    | The orchestration loop, leases, checks, harness setup                  |
| Black-box cases for every command                                 | A site                                                                 |

## Where the code lives

```mermaid
flowchart LR
  subgraph sdlc["osdlc/sdlc (this repo)"]
    tool["@osdlc/sdlc"]
  end
  subgraph osdlc["osdlc/osdlc (libraries)"]
    clitool["@osdlc/cli-tool"]
    cs["@osdlc/corpus-schema"]
    profile["@osdlc/corpus-profile-sdlc"]
    gen["type generator (new)"]
  end
  tool -- commands --> clitool
  tool -- validation --> cs
  tool -- schemas and types --> profile
  gen -- writes the types of --> profile
```

| Repo          | Holds                                                       | Depends on                      |
| ------------- | ----------------------------------------------------------- | ------------------------------- |
| `osdlc/osdlc` | Libraries that know nothing of `sdlc`, and the sdlc profile | Nothing here                    |
| `osdlc/sdlc`  | The tool                                                    | `osdlc/osdlc`, by exact version |
| `sksizer/dev` | `sdlc` 0.18.0 and the loop, until each piece moves          | Both                            |

The arrow never points back: nothing in `osdlc/osdlc` imports this repo.

## Design

Each point is marked **settled** (the owner ruled) or **proposed** (this document's call, open to
review).

### 1. Kinds

Settled: six kinds, and their schemas come from the published sdlc profile. This repo holds no
schema of its own. The profile holds 14 kinds; a corpus takes the ones it names.

From the profile at 0.1.0:

| Kind       | Folder          | Id        | States                                     | Links to            |
| ---------- | --------------- | --------- | ------------------------------------------ | ------------------- |
| product    | `products/`     | `PR-XXXX` | draft, active, sunset                      |                     |
| capability | `capabilities/` | `C-XXXX`  | planned, building, verified, retired       | product, capability |
| driver     | `drivers/`      | `DR-XXXX` | proposed, validated, resolved, retired     | product             |
| principle  | `principles/`   | `P-XXXX`  | draft, published, retired                  | principle, standard |
| term       | `terms/`        | `TM-XXXX` | draft, active, retired                     |                     |
| decision   | `decisions/`    | `D-XXXX`  | proposed, accepted, superseded, deprecated | decision            |

- A state is written `open/<state>` or `closed/<state>`.
- A record is a Markdown file, `<id>-<slug>.md`, with its fields in frontmatter.
- A principle may link to a standard, a kind this release leaves out. See open question 4.

### 2. A project on disk

Proposed. After `sdlc setup`:

```text
my-repo/
  sdlc.yaml                          marks the project, holds the tool's settings
  docs/planning/
    planning.corpus-schema.md        marks the corpus, names the profile and the kinds
    products/PR-7K2M-my-product.md
    capabilities/
    drivers/
    principles/
    terms/
    decisions/
```

The corpus root file:

```yaml
---
corpus-schema: 0
level: 2
extends:
  sdlc: "@osdlc/corpus-profile-sdlc"
uses: [sdlc/products, sdlc/capabilities, sdlc/drivers, sdlc/principles, sdlc/terms, sdlc/decisions]
---
```

| File                        | Read by                | Says                                                            |
| --------------------------- | ---------------------- | --------------------------------------------------------------- |
| `sdlc.yaml`                 | `sdlc`                 | Where the corpus is, and later the tool's other settings        |
| `planning.corpus-schema.md` | Any corpus-schema tool | Which kinds the corpus holds, and where their schemas come from |

Today `sdlc` treats a folder as a project when `sdlc.yaml` sits beside `docs/planning/`. That path
is fixed in code, and the corpus has no root file. See open questions 1 and 2.

### 3. Validation and types

| Part           | Design                                                                                                                                                                                                 | Status                     |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------- |
| Validation     | Through `@osdlc/corpus-schema`, against the profile. Findings carry a file, a field and a rule. Links between records are checked.                                                                     | Settled                    |
| Types          | Generated from the profile's schemas. None declared by hand.                                                                                                                                           | Settled                    |
| Type generator | Does not exist yet ([osdlc/osdlc#842](https://github.com/osdlc/osdlc/issues/842)). The schemas are plain JSON Schema with `x-ref` and `x-id-pattern` on top, so an existing generator does most of it. | To build, in `osdlc/osdlc` |
| Model packs    | Deferred. The profile's schema files are kept by hand.                                                                                                                                                 | Settled                    |

### 4. Commands, declared once

Settled: each command is declared once on the command tree of `@osdlc/cli-tool`. The three
surfaces come from that declaration.

| Surface | From                      | Offers                                                     |
| ------- | ------------------------- | ---------------------------------------------------------- |
| CLI     | `@osdlc/cli-tool/command` | Every command, with `--json` and a schema for the document |
| MCP     | `@osdlc/cli-tool/mcp`     | One tool per read command, such as `product_list`          |
| HTTP    | `@osdlc/cli-tool/http`    | Read commands, on localhost with a bearer token            |

Proposed command names. They keep the verbs `sdlc` uses today.

| Command                                   | Does                                                         | Read-only   |
| ----------------------------------------- | ------------------------------------------------------------ | ----------- |
| `sdlc <kind> create`                      | Mints an id and writes a record                              | No          |
| `sdlc <kind> get <id>`                    | One record: fields, title, path, body                        | Yes         |
| `sdlc <kind> list`                        | The records of a kind, filtered                              | Yes         |
| `sdlc <kind> update <id> --state <state>` | Changes the state. Refuses a state the schema does not list. | No          |
| `sdlc validate`                           | Validates the corpus, or the files named                     | Yes         |
| `sdlc config check`                       | Checks `sdlc.yaml` against its schema                        | Yes         |
| `sdlc setup`, `setup plan`, `setup apply` | See 5                                                        | `plan` only |
| `sdlc mcp`, `sdlc mcp register`           | Serves MCP on stdio; sets it up for a harness                |             |
| `sdlc serve-api`                          | Serves the HTTP API                                          |             |

Of the six kinds, `sdlc` today creates only capability and term, and updates only capability. So
create and update for the others are new code, written once for any kind from its schema. See open
question 3.

### 5. Setup

| Command                             | Does                                                                 |
| ----------------------------------- | -------------------------------------------------------------------- |
| `sdlc setup plan --choices <file>`  | Lists the files it would write. Writes nothing.                      |
| `sdlc setup apply --choices <file>` | Writes them, on a branch. A second run changes nothing.              |
| `sdlc setup`                        | Asks the questions, shows the plan, applies it when the user agrees. |

- Settled: a terminal wizard. It asks for the product's name, a one-line description, and which of
  the six kinds to start with.
- It writes `sdlc.yaml`, the corpus root file, a folder for each kind chosen and one product record.
  It offers a pull request when the repo has a remote.
- When input is not a terminal it does not wait. It says to pass `--choices` and exits non-zero.
- Proposed: the questions are data that the setup steps own, so a later desktop wizard asks the
  same ones. The prompts use `@osdlc/cli-tool/prompt`.

### 6. `sdlc.yaml` starter spec

Settled: a spec page and a JSON Schema, at version 0, for the keys this release reads and nothing
more. Keys the spec does not name are allowed, so an `sdlc.yaml` written by 0.18.0 passes.

Proposed: one key.

| Key      | Type | Default         | Does                                       |
| -------- | ---- | --------------- | ------------------------------------------ |
| `corpus` | path | `docs/planning` | The folder that holds the corpus root file |

The tool finds a project by walking up from the working directory to the first `sdlc.yaml`.

### 7. Layout of this repo

Proposed: one npm package with four modules, and a lint rule on which may import which.

| Module     | Holds                                             | May import                          |
| ---------- | ------------------------------------------------- | ----------------------------------- |
| `validate` | Record and corpus validation                      | `@osdlc/corpus-schema`, the profile |
| `entities` | Create, get, list, update; id minting             | `validate`                          |
| `setup`    | The questions, plan and apply                     | `entities`                          |
| `commands` | The command tree, the wizard, MCP and HTTP mounts | All of the above, `@osdlc/cli-tool` |

Each module becomes its own package when a second consumer needs it. The desktop app is the first
likely one. See open question 6.

### 8. Tests

Settled: fully tested, so a port to another language can be checked later.

| Layer           | What                                                                                                                                                              |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit            | Each module, in TypeScript                                                                                                                                        |
| Black-box cases | Data, with no TypeScript: a small corpus, a command line, and the exit code, `--json` document and files expected. A runner starts the built `sdlc` and compares. |
| Surfaces        | The same cases run through MCP and HTTP, since they come from the same commands                                                                                   |
| Parity          | Fixtures of the six kinds from `sksizer/dev` get the same findings here as from 0.18.0                                                                            |
| Clean machine   | Install from npm on macOS and Linux with only Node, then the whole run on a repo that is not ours                                                                 |

The black-box cases are what a port has to pass.

### 9. Release

- Pull requests run lint, typecheck, tests and the cases in hosted CI. A failure blocks the merge.
- A release publishes to npm from CI, never from a laptop. No release while a case fails.
- Dependencies on `@osdlc` libraries are pinned to exact versions.
- The README and the changelog open by saying what this release holds and what has not moved yet.

## Steps

Steps with the same number do not wait on each other.

| Step | Work                                                                                          | Repo          | Task     |
| ---- | --------------------------------------------------------------------------------------------- | ------------- | -------- |
| 0    | Record which repo holds what                                                                  | `sksizer/dev` | `T-VQ8B` |
| 1    | CI, release pipeline, licence. A placeholder package proves the publish.                      | `osdlc/sdlc`  | `T-NETT` |
| 1    | Map today's op registry onto the command tree, and find the gaps in the MCP and HTTP adapters | `sksizer/dev` | `T-8O2H` |
| 1    | Keep the profile by hand; CI validates and publishes it                                       | `osdlc/osdlc` | `T-ARRD` |
| 2    | `sdlc.yaml` starter spec                                                                      | `osdlc/sdlc`  | `T-SABV` |
| 2    | Make the profile and today's schemas agree on the six kinds; publish a new profile version    | `osdlc/osdlc` | `T-W2EG` |
| 2    | Type generator                                                                                | `osdlc/osdlc` | `T-0FTC` |
| 3    | `validate`                                                                                    | `osdlc/sdlc`  | `T-M8A0` |
| 4    | `entities`                                                                                    | `osdlc/sdlc`  | `T-A13A` |
| 5    | Entity commands and the CLI                                                                   | `osdlc/sdlc`  | `T-A9IX` |
| 6    | MCP and HTTP                                                                                  | `osdlc/sdlc`  | `T-5M6K` |
| 6    | Setup plan and apply                                                                          | `osdlc/sdlc`  | `T-4KAH` |
| 7    | The wizard                                                                                    | `osdlc/sdlc`  | `T-PVLO` |
| 8    | Black-box cases for every command                                                             | `osdlc/sdlc`  | `T-AIQO` |
| 9    | Publish 0.19.0                                                                                | `osdlc/sdlc`  | `T-7DV9` |
| 10   | Quickstart in the README                                                                      | `osdlc/sdlc`  | `T-EF0M` |
| 11   | The clean-machine run, recorded                                                               | `osdlc/sdlc`  | `T-XUXO` |

The task records are in `sksizer/dev` for now. See open question 9.

### Pull requests to this repo

| Order | Pull request                                    | Steps |
| ----- | ----------------------------------------------- | ----- |
| 1     | This design                                     |       |
| 2     | Workspace, CI, licence and the release pipeline | 1     |
| 3     | `sdlc.yaml` spec, schema and `config check`     | 2     |
| 4     | `validate`                                      | 3     |
| 5     | `entities`                                      | 4     |
| 6     | Entity commands and the CLI                     | 5     |
| 7     | MCP and HTTP                                    | 6     |
| 8     | Setup plan and apply                            | 6     |
| 9     | The wizard                                      | 7     |
| 10    | Black-box cases                                 | 8     |
| 11    | Release 0.19.0, with the quickstart             | 9, 10 |
| 12    | The clean-machine record                        | 11    |

## Open questions

| #   | Question                                                                                                                                                                                                  | Recommendation                                                                                                                                                                                                                                                                             |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | How does a corpus find the profile? corpus-schema finds a package in `node_modules` in the corpus folder or above it. A repo with `sdlc` installed globally, or one that is not a Node project, has none. | `corpus-schema` takes extra folders to search, and `sdlc` passes its own install. The cost: plain `corpus-schema validate` fails in that repo. The other choice is a copy of the profile in the repo, named by path, which every tool can read but which adds files and an update command. |
| 2   | How do `sdlc.yaml` and the corpus root file relate?                                                                                                                                                       | `sdlc.yaml` names the corpus folder with `corpus`. The root file never names `sdlc.yaml`. A missing root file is an error that says to run `sdlc setup`. To check: that 0.18.0 accepts a `corpus` key it does not know.                                                                    |
| 3   | Create and update are new for four and five of the six kinds.                                                                                                                                             | Write them once, driven by the kind's schema, not once per kind.                                                                                                                                                                                                                           |
| 4   | A principle may link to a standard, and standards are out.                                                                                                                                                | Check what corpus-schema does with an `x-ref` to a kind the corpus does not use. If it is an error, the link narrows to principles in this release.                                                                                                                                        |
| 5   | Is reference in or out? It was left out with standard, without a ruling.                                                                                                                                  | Out.                                                                                                                                                                                                                                                                                       |
| 6   | One package with modules, or one package per module?                                                                                                                                                      | One package now.                                                                                                                                                                                                                                                                           |
| 7   | May any state follow any other?                                                                                                                                                                           | Yes in this release: any state the schema lists. Rules for moves come with the lifecycle design.                                                                                                                                                                                           |
| 8   | Which licence?                                                                                                                                                                                            | `MIT OR Apache-2.0`, as the `@osdlc` packages.                                                                                                                                                                                                                                             |
| 9   | Where do this repo's planning records live?                                                                                                                                                               | In `sksizer/dev` until the tool can hold tasks, then here.                                                                                                                                                                                                                                 |
| 10  | What is the corpus root file called?                                                                                                                                                                      | `planning.corpus-schema.md`, so the corpus's name is `planning`.                                                                                                                                                                                                                           |
