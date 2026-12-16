# `sdlc.yaml`, version 0

|         |                                                                                   |
| ------- | --------------------------------------------------------------------------------- |
| Status  | Draft, part of the 0.1 mockup. It may change.                                     |
| Schema  | [sdlc.schema.json](sdlc.schema.json)                                              |
| Read by | `sdlc` 0.1                                                                        |
| Follows | The layout convention in [#5](https://github.com/osdlc/sdlc/pull/5), also a draft |

## Purpose

`sdlc/sdlc.yaml` marks a folder as an sdlc project and holds the tool's settings for it. This
version defines the keys `sdlc` 0.1 reads, and how a tool treats every other key. It is a starter:
later versions add keys and take none away without a notice period.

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
```

- Everything under `sdlc/` is committed, except `sdlc/.local/`.
- `sdlc/.local/` is reserved for what is one person's or one machine's. Version 0 writes nothing
  there, and has no local config file. The layout convention says how the folder ignores itself
  and that it MUST be safe to delete.
- `sdlc` writes nowhere else in the repo, except a file the user asks for by name: `.mcp.json`,
  or the skill of a coding agent, such as `.claude/skills/sdlc-model/SKILL.md`.

## The file

- `sdlc/sdlc.yaml` is YAML, in UTF-8. Its content MUST be a mapping, or empty. An empty file is a
  valid project with every key at its default.
- It is committed, and holds what every person and agent on the project shares. Nothing in it is
  a fact about one machine.
- Comments and key order carry no meaning. A tool that rewrites the file SHOULD keep both.

## Finding the project

- The project root is the nearest folder, at or above the working directory, that holds
  `sdlc/sdlc.yaml`.
- A command that needs a project and finds none MUST exit with code 1 and say to run `sdlc setup`.
  It MUST NOT guess a root from `.git`, from a folder named `sdlc` with no `sdlc.yaml` in it, or
  from a folder of documents.
- `--project-root <path>` names the root and skips the search.
- A second `sdlc/sdlc.yaml` below the root starts a project of its own. Version 0 says no more
  about nested projects.
- `sdlc.yaml` at the project root, where `sdlc` 0.19 kept it, is not read. There is no fallback
  to the old layout.

## Keys

| Key        | Type   | Default         | Does                                        |
| ---------- | ------ | --------------- | ------------------------------------------- |
| `entities` | string | `sdlc/entities` | The folder that holds the entity documents. |

### Paths

A path in this file is a project path, and one set of rules holds for every key that takes one.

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
- `sdlc setup` writes it, at the default or not, so the file shows where the documents are.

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

| Case           | Example                 | A tool MUST                                           |
| -------------- | ----------------------- | ----------------------------------------------------- |
| A reserved key | `orchestrator`, `hooks` | Accept it, not read it, and say nothing               |
| Any other key  | `entites`               | Accept it, not read it, and warn once, naming the key |

The reserved keys are the names later versions will use: the top-level keys of `sdlc` 0.19, whose
features come over in steps. They are listed in the schema with no rule on their value. So a
project's file can already hold the settings of a later stage, and a typo is still caught.

An unknown key is a warning and never an error. A newer `sdlc` may have written it.

## Bad values

A value that breaks a rule of a key this version defines is an error. The tool MUST exit with code
1 and print one line for each, as `<file>: <key>: <rule>`. It MUST NOT fall back to the default.

## Checking the files

`sdlc config check` checks the file against this spec, and names it by its path from the project
root.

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

| File                                                        | Shows                                                      |
| ----------------------------------------------------------- | ---------------------------------------------------------- |
| [ok-setup.yaml](examples/ok-setup.yaml)                     | The `sdlc/sdlc.yaml` that `sdlc setup` writes              |
| [ok-empty.yaml](examples/ok-empty.yaml)                     | An empty file: the entity documents are in `sdlc/entities` |
| [ok-reserved-keys.yaml](examples/ok-reserved-keys.yaml)     | A file with keys reserved for later versions               |
| [ok-entities-moved.yaml](examples/ok-entities-moved.yaml)   | `entities` set to a folder outside `sdlc/`                 |
| [warn-unknown-key.yaml](examples/warn-unknown-key.yaml)     | A typo in a key                                            |
| [bad-absolute.yaml](examples/bad-absolute.yaml)             | `entities` as an absolute path                             |
| [bad-machine-path.yaml](examples/bad-machine-path.yaml)     | `entities` under `~`                                       |
| [bad-leaves-project.yaml](examples/bad-leaves-project.yaml) | `entities` with a `..` component                           |
| [bad-type.yaml](examples/bad-type.yaml)                     | `entities` as a list                                       |

## Not in version 0

- A local config file, and a file for the whole machine. `sdlc` 0.19 layers both over the
  project's file.
- A key that names a model. `sdlc` calls no model in version 0: drafting is a skill that the
  user's own coding agent runs.
- A key that takes a machine path, such as where other repos are on disk.
- Anything `sdlc` writes as it runs.
- More than one corpus in a project.
- Every key of the later stages: workflows, the loop, checks, pull requests, harnesses.

## Open questions

| #   | Question                                                                                                                     | Recommendation                                                            |
| --- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| 1   | Does a file state its spec version?                                                                                          | No key. The schema's `$id` carries it, and the tool knows which it reads. |
| 2   | Does 0.1 read `mcp.deny`, a reserved key that hides a command from agents?                                                   | Not yet. It stays reserved until someone needs it.                        |
| 3   | The machine file becomes `<config-home>/sdlc/sdlc.yaml` when it comes over. Does `@osdlc/config-layers` let the name change? | Not checked.                                                              |
| 4   | Does setup make a folder for each chosen kind, with a `.gitkeep`, or does the first `create` make it?                        | Setup makes them. Both work with corpus-schema 0.9.0.                     |
| 5   | A later version may hold several corpora. Does `entities` become a list?                                                     | No. A list would be a new key, and `entities` stays the one-folder form.  |
