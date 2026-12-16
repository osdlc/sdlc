# `sdlc.yaml`, version 0

|         |                                                                                   |
| ------- | --------------------------------------------------------------------------------- |
| Status  | Draft, part of the 0.1 mockup. It may change.                                     |
| Schema  | [sdlc.schema.json](sdlc.schema.json)                                              |
| Read by | `sdlc` 0.1                                                                        |
| Follows | The layout convention in [#5](https://github.com/osdlc/sdlc/pull/5), also a draft |

## Purpose

`sdlc/sdlc.yaml` marks a folder as an sdlc project and holds the tool's settings for it.
`sdlc/.local/sdlc.local.yaml` holds one person's settings. This version defines the keys `sdlc` 0.1
reads, and how a tool treats every other key. It is a starter: later versions add keys and take
none away without a notice period.

The words MUST, MUST NOT, SHOULD and MAY are used as in RFC 2119.

## The folder

Everything `sdlc` keeps in a repo is in one folder, `sdlc/`, at the project root. Its name is
fixed: no key moves it.

```
<project root>/
  sdlc/
    sdlc.yaml              the project's settings       committed
    entities/              the entity documents         committed
    .local/                one person's, one machine's  never committed
      sdlc.local.yaml      that person's settings
      .gitignore           one rule, `*`
```

- Everything under `sdlc/` is committed, except `sdlc/.local/`.
- Nothing under `sdlc/.local/` is committed. The folder holds a `.gitignore` with the one rule `*`,
  which hides the whole folder from git, that file included. So `sdlc` never edits the repo's own
  `.gitignore`.
- `sdlc/.local/` MUST be safe to delete. It holds what can be asked again or built again, and
  nothing else. Anything that has to last is committed, or is on the remote.
- `sdlc` writes nowhere else in the repo, except a file the user asks for by name, such as
  `.mcp.json`.

## The files

| File                          | Whose       | Committed | Holds                                              |
| ----------------------------- | ----------- | --------- | -------------------------------------------------- |
| `sdlc/sdlc.yaml`              | The project | Yes       | What every person and agent on the project shares  |
| `sdlc/.local/sdlc.local.yaml` | One person  | No        | What differs by person, such as the model they use |

- Each is YAML, in UTF-8. Its content MUST be a mapping, or empty. An empty `sdlc/sdlc.yaml` is a
  valid project with every key at its default.
- Both files take the same keys. A key set in the local file replaces the value of that top-level
  key in the project's file, whole. The two values are never merged.
- Comments and key order carry no meaning. A tool that rewrites a file SHOULD keep both.

## Finding the project

- The project root is the nearest folder, at or above the working directory, that holds
  `sdlc/sdlc.yaml`.
- A command that needs a project and finds none MUST exit with code 1 and say to run `sdlc setup`.
  It MUST NOT guess a root from `.git`, from a folder named `sdlc` with no `sdlc.yaml` in it, or
  from a folder of documents.
- `--project-root <path>` names the root and skips the search.
- A second `sdlc/sdlc.yaml` below the root starts a project of its own. Version 0 says no more
  about nested projects.
- `sdlc` 0.19 keeps the file at the project root, as `sdlc.yaml`, with `sdlc.local.yaml` beside
  it. A folder that holds that file and no `sdlc/sdlc.yaml` is a 0.19 project, and a tool reads
  its two files from there. Where both exist, `sdlc/sdlc.yaml` is read and a warning names the
  other.

## Keys

| Key                 | Type            | Default         | Does                                           |
| ------------------- | --------------- | --------------- | ---------------------------------------------- |
| `entities`          | string          | `sdlc/entities` | The folder that holds the entity documents.    |
| `assistant.profile` | list of strings | unset           | The models that draft records, tried in order. |

### Paths

A path in these files is a project path, and one set of rules holds for every key that takes one.

- It is from the project root, with `/` between folders, on every platform.
- It MUST be relative and MUST stay inside the project: no leading `/`, no drive letter, and no
  `..` component.
- It MUST NOT be a machine path: one that is absolute, or under `~`. A fact about one machine does
  not belong in a file the repo shares. Version 0 has no key that takes a machine path.

### `entities`

- The folder of the project's corpus: it MUST hold exactly one corpus root file,
  `<name>.corpus-schema.md`, as the
  [corpus-schema spec](https://github.com/osdlc/osdlc/blob/main/packages/conformance/corpus-schema/SPEC.md)
  defines it. A missing folder, or a folder with no root file, is an error that says to run
  `sdlc setup`.
- The default keeps the entity documents inside `sdlc/`, apart from the documents a repo already
  has under `docs/`.
- It SHOULD be set in the project's file, since every person on the project reads the same
  corpus. `sdlc setup` writes it, at the default or not, so the file shows where they are.
- `sdlc` 0.19 fixed this folder as `docs/planning`. A project that comes from 0.19 keeps its
  documents there by setting `entities: docs/planning`. When the key is unset, the default folder
  is missing and `docs/planning` holds a corpus root file, the error SHOULD say to set that.

### `assistant.profile`

The assistant is the part of `sdlc` that asks a model to draft records, which a person then
reviews. The model is the person's own: `sdlc` reaches it through a coding-agent tool that is
installed and signed in on their machine.

- The value is a list of references, tried in order. The first whose tool is installed and usable
  is the one that runs.
- A reference is `tool` or `tool/model`: `claude`, `claude/sonnet`, `codex/gpt-5`. The tool is one
  `@osdlc/agent-call` has an adapter for. The model is a name that tool knows; with none, the tool's
  own default runs.
- Unset means there is no assistant. A command that needs one MUST exit with code 1 and say how to
  set it. It MUST NOT pick a model for the person.
- `sdlc` MUST NOT read, hold or ask for an API key. The tool it calls owns its sign-in.
- It SHOULD be set in the local file, since the tools on a machine differ by person. A project MAY
  set it in its own file as a default for a team that shares one tool.
- A reference whose tool is unknown, or whose model the tool is known not to have, is an error
  that names the nearest valid one. A model the tool may have, and `sdlc` does not know, is a
  warning.
- This is the reference form of `sdlc` 0.19, without its effort levels, context sizes, wildcards
  and named `profiles:` entries. Those are a later version's.

## The corpus root file

| File                      | Read by                | Says                                            |
| ------------------------- | ---------------------- | ----------------------------------------------- |
| `sdlc/sdlc.yaml`          | `sdlc`                 | Where the corpus is, and the tool's settings    |
| `<name>.corpus-schema.md` | Any corpus-schema tool | Which kinds the corpus holds, and their schemas |

- `sdlc/sdlc.yaml` names the corpus folder, with `entities`. The corpus root file never names
  `sdlc.yaml`.
- `sdlc/sdlc.yaml` MUST NOT list kinds, schemas or records. The corpus root file is the one place
  a project says which kinds it holds.
- So a corpus is whole without `sdlc`: any corpus-schema tool reads it. And an `sdlc.yaml` is small
  enough to read in one look.

## Keys this version does not define

A file may hold keys this version does not define. There are two cases.

| Case                 | Example                 | A tool MUST                                           |
| -------------------- | ----------------------- | ----------------------------------------------------- |
| A key of a later one | `orchestrator`, `hooks` | Accept it, not read it, and say nothing               |
| Any other key        | `entites`               | Accept it, not read it, and warn once, naming the key |

The keys of the first case are the top-level keys of `sdlc` 0.19, the version this tool is being
moved out of. They are listed in the schema with no rule on their value. So a file written for 0.19
passes, and a typo is still caught.

An unknown key is a warning and never an error. A newer `sdlc` may have written it.

## Bad values

A value that breaks a rule of a key this version defines is an error. The tool MUST exit with code
1 and print one line for each, as `<file>: <key>: <rule>`. It MUST NOT fall back to the default.

## Checking the files

`sdlc config check` checks the project's file, and the local file when there is one, against this
spec. It prints a result for each, and names each by its path from the project root.

| Result                     | Output                                                                    | Exit |
| -------------------------- | ------------------------------------------------------------------------- | ---- |
| Valid                      | `ok: <file>: spec version 0, <n> key(s) set`                              | 0    |
| Valid, with an unknown key | `warning: <file>: <key>: not a key of spec version 0`, then the `ok` line | 0    |
| A bad value                | `<file>: <key>: <rule>`, then `<file>: <n> error(s)`                      | 1    |
| No project                 | `sdlc: no sdlc/sdlc.yaml here or in any folder above`                     | 1    |

The schema ships in the package. An editor checks a file as it is typed when its first line names
the schema:

```yaml
# yaml-language-server: $schema=https://raw.githubusercontent.com/osdlc/sdlc/main/schema/sdlc.schema.json
entities: sdlc/entities
```

## Examples

The files in [examples/](examples/) are the test cases. A name that starts with `ok` MUST pass, one
that starts with `warn` MUST pass with one warning, and one that starts with `bad` MUST fail.

| File                                                                  | Shows                                                      |
| --------------------------------------------------------------------- | ---------------------------------------------------------- |
| [ok-setup.yaml](examples/ok-setup.yaml)                               | The `sdlc/sdlc.yaml` that `sdlc setup` writes              |
| [ok-local-assistant.yaml](examples/ok-local-assistant.yaml)           | The `sdlc/.local/sdlc.local.yaml` it writes                |
| [ok-empty.yaml](examples/ok-empty.yaml)                               | An empty file: the entity documents are in `sdlc/entities` |
| [ok-from-0.19.yaml](examples/ok-from-0.19.yaml)                       | A file with keys of `sdlc` 0.19                            |
| [ok-moved-from-0.19.yaml](examples/ok-moved-from-0.19.yaml)           | A 0.19 project that keeps `docs/planning`                  |
| [warn-unknown-key.yaml](examples/warn-unknown-key.yaml)               | A typo in a key                                            |
| [bad-absolute.yaml](examples/bad-absolute.yaml)                       | `entities` as an absolute path                             |
| [bad-machine-path.yaml](examples/bad-machine-path.yaml)               | `entities` under `~`                                       |
| [bad-leaves-project.yaml](examples/bad-leaves-project.yaml)           | `entities` with a `..` component                           |
| [bad-type.yaml](examples/bad-type.yaml)                               | `entities` as a list                                       |
| [bad-assistant-profile.yaml](examples/bad-assistant-profile.yaml)     | `assistant.profile` as one string                          |
| [bad-assistant-reference.yaml](examples/bad-assistant-reference.yaml) | A reference that is not `tool/model`                       |

The schema checks the shape of a reference. Whether its tool and model exist is the tool's check,
against what is installed, and no example file covers it.

## Not in version 0

- A file for the whole machine. `sdlc` 0.19 layers one under the other two.
- A key that takes a machine path, such as where other repos are on disk.
- Anything `sdlc` writes as it runs. Version 0 puts one file in `sdlc/.local/`, the person's
  settings.
- More than one corpus in a project.
- Named `profiles:`, and which model does which kind of work.
- A model reached by an address and a key, with no coding-agent tool between.
- Every key of the later stages: workflows, the loop, checks, pull requests, harnesses.

## Open questions

| #   | Question                                                                                     | Recommendation                                                                                                                                             |
| --- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Does a file state its spec version?                                                          | No key. The schema's `$id` carries it, and the tool knows which it reads.                                                                                  |
| 2   | `sdlc` 0.19 has no `entities` key and fixes the folder as `docs/planning`. Does it gain one? | Yes. Its default stays `docs/planning` until it moves. A project names the folder, so both tools agree on one file.                                        |
| 3   | `sdlc` 0.19 has no `assistant` key. It names a model with `profile:` under each feature.     | Keep that shape: `assistant.profile` here, read the same way as `verify.profile`.                                                                          |
| 4   | Is a coding-agent tool the only way to reach a model?                                        | In 0.1, yes. It needs no key handling. A direct address is a later version's call.                                                                         |
| 5   | Does 0.1 read `mcp.deny`, a 0.19 key that hides a command from agents?                       | Not yet. It is a later key until someone needs it.                                                                                                         |
| 6   | Is the local file named `sdlc.local.yaml`, though the folder already says `.local`?          | Yes. The name is the one 0.19 uses, and a file finder tells it from `sdlc.yaml` at a glance.                                                               |
| 7   | Does 0.1 read a 0.19 project's `sdlc.yaml` from the project root?                            | Yes, as "Finding the project" says, so `sksizer/dev` can use both tools before it moves the file.                                                          |
| 8   | The machine file of 0.19 is `<config-home>/sdlc/config.yaml`. Does it become `sdlc.yaml`?    | Yes, when it comes over, so the file has one name everywhere. `@osdlc/config-layers` sets the name today; whether it can be changed there was not checked. |
| 9   | A later version may hold several corpora. Does `entities` become a list?                     | No. A list would be a new key, and `entities` stays the one-folder form.                                                                                   |
