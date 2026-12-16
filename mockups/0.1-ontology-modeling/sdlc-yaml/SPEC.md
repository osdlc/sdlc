# `sdlc.yaml`, version 0

|         |                                               |
| ------- | --------------------------------------------- |
| Status  | Draft, part of the 0.1 mockup. It may change. |
| Schema  | [sdlc.schema.json](sdlc.schema.json)          |
| Read by | `sdlc` 0.1                                    |

## Purpose

`sdlc.yaml` marks a folder as an sdlc project and holds the tool's settings for it. This version
defines the keys `sdlc` 0.1 reads, and how a tool treats every other key. It is a starter: later
versions add keys and take none away without a notice period.

The words MUST, MUST NOT, SHOULD and MAY are used as in RFC 2119.

## The file

- The file is named `sdlc.yaml` and sits at the root of the project.
- It is YAML, in UTF-8. Its content MUST be a mapping, or empty. An empty file is a valid project
  with every key at its default.
- Comments and key order carry no meaning. A tool that rewrites the file SHOULD keep both.

## Finding the project

- The project root is the nearest folder, at or above the working directory, that holds
  `sdlc.yaml`.
- A command that needs a project and finds none MUST exit with code 1 and say to run `sdlc setup`.
  It MUST NOT guess a root from `.git` or from `docs/planning/`.
- `--project-root <path>` names the root and skips the search.
- A second `sdlc.yaml` in a folder below the root starts a project of its own. Version 0 says no
  more about nested projects.

## Keys

| Key      | Type   | Default         | Does                                                  |
| -------- | ------ | --------------- | ----------------------------------------------------- |
| `corpus` | string | `docs/planning` | The folder that holds the project's corpus root file. |

### `corpus`

- A path from the project root, with `/` between folders, on every platform.
- It MUST be relative and MUST stay inside the project: no leading `/`, no drive letter, and no
  `..` component.
- The folder it names MUST hold exactly one corpus root file, `<name>.corpus-schema.md`, as the
  [corpus-schema spec](https://github.com/osdlc/osdlc/blob/main/packages/conformance/corpus-schema/SPEC.md)
  defines it. A missing folder, or a folder with no root file, is an error that says to run
  `sdlc setup`.

## The two files

| File                      | Read by                | Says                                            |
| ------------------------- | ---------------------- | ----------------------------------------------- |
| `sdlc.yaml`               | `sdlc`                 | Where the corpus is, and the tool's settings    |
| `<name>.corpus-schema.md` | Any corpus-schema tool | Which kinds the corpus holds, and their schemas |

- `sdlc.yaml` names the corpus folder. The corpus root file never names `sdlc.yaml`.
- `sdlc.yaml` MUST NOT list kinds, schemas or records. The corpus root file is the one place a
  project says which kinds it holds.
- So a corpus is whole without `sdlc`: any corpus-schema tool reads it. And an `sdlc.yaml` is small
  enough to read in one look.

## Keys this version does not define

A file may hold keys this version does not define. There are two cases.

| Case                 | Example                 | A tool MUST                                           |
| -------------------- | ----------------------- | ----------------------------------------------------- |
| A key of a later one | `orchestrator`, `hooks` | Accept it, not read it, and say nothing               |
| Any other key        | `corpse`                | Accept it, not read it, and warn once, naming the key |

The keys of the first case are the top-level keys of `sdlc` 0.19, the version this tool is being
moved out of. They are listed in the schema with no rule on their value. So a file written for 0.19
passes, and a typo is still caught.

An unknown key is a warning and never an error. A newer `sdlc` may have written it.

## Bad values

A value that breaks a rule of a key this version defines is an error. The tool MUST exit with code
1 and print one line for each, as `sdlc.yaml: <key>: <rule>`. It MUST NOT fall back to the default.

## Checking a file

`sdlc config check` checks the project's `sdlc.yaml` against this spec.

| Result                     | Output                                                                       | Exit |
| -------------------------- | ---------------------------------------------------------------------------- | ---- |
| Valid                      | `ok: sdlc.yaml: spec version 0, <n> key(s) set`                              | 0    |
| Valid, with an unknown key | `warning: sdlc.yaml: <key>: not a key of spec version 0`, then the `ok` line | 0    |
| A bad value                | `sdlc.yaml: <key>: <rule>`, then `sdlc.yaml: <n> error(s)`                   | 1    |
| No `sdlc.yaml`             | `sdlc: no sdlc.yaml here or in any folder above`                             | 1    |

The schema ships in the package. An editor checks a file as it is typed when its first line names
the schema:

```yaml
# yaml-language-server: $schema=https://raw.githubusercontent.com/osdlc/sdlc/main/schema/sdlc.schema.json
corpus: docs/planning
```

## Examples

The files in [examples/](examples/) are the test cases. A name that starts with `ok` MUST pass, one
that starts with `warn` MUST pass with one warning, and one that starts with `bad` MUST fail.

| File                                                        | Shows                           |
| ----------------------------------------------------------- | ------------------------------- |
| [ok-setup.yaml](examples/ok-setup.yaml)                     | What `sdlc setup` writes        |
| [ok-empty.yaml](examples/ok-empty.yaml)                     | An empty file: every default    |
| [ok-from-0.19.yaml](examples/ok-from-0.19.yaml)             | A file with keys of `sdlc` 0.19 |
| [warn-unknown-key.yaml](examples/warn-unknown-key.yaml)     | A typo in a key                 |
| [bad-absolute.yaml](examples/bad-absolute.yaml)             | `corpus` as an absolute path    |
| [bad-leaves-project.yaml](examples/bad-leaves-project.yaml) | `corpus` with a `..` component  |
| [bad-type.yaml](examples/bad-type.yaml)                     | `corpus` as a list              |

## Not in version 0

- `sdlc.local.yaml` and a file for the whole machine. `sdlc` 0.19 layers them over `sdlc.yaml`.
- More than one corpus in a project.
- Every key of the later stages: workflows, the loop, checks, pull requests, harnesses.

## Open questions

| #   | Question                                                                                   | Recommendation                                                                     |
| --- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| 1   | Does the file state its spec version?                                                      | No key. The schema's `$id` carries it, and the tool knows which it reads.          |
| 2   | `sdlc` 0.19 has no `corpus` key and fixes the folder as `docs/planning`. Does it gain one? | Yes, with the same default, so both tools agree on one file.                       |
| 3   | Does 0.1 read `mcp.deny`, a 0.19 key that hides a command from agents?                     | Not yet. It is a later key until someone needs it.                                 |
| 4   | Is `corpus` the right name, given that a later version may hold several?                   | Yes. A list would be a new key, `corpora`, and `corpus` stays the one-corpus form. |
