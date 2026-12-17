---
type: decision
id: D-2YHV
title: The sdlc.yaml spec, version 0
created: 2026-12-16
state: open/proposed
related:
  - "[[D-7QKM-the-commands-of-sdlc-0-1]]"
tags:
  - first-release
  - config
need_human_review: true
---

# The sdlc.yaml spec, version 0

## Summary

- **One file, committed.** The config of a project is `sdlc/sdlc.yaml`. It is also the one thing
  that marks a folder as an sdlc project.
- **One key.** Version 0 defines `entities`, the folder of the entity documents. Its default is
  `sdlc/entities`.
- **Paths stay in the project.** A path in the file is from the project root and inside it. A
  path of one machine is an error.
- **Three rules for everything else.** A key the spec does not know is a warning. A top-level key
  of `sdlc` 0.19 passes in silence. A bad value is an error, with no fallback to the default.
- **No layers.** Version 0 has no local file, no machine file and no key that names a model.
- **A spec, not only a schema.** It is prose, a JSON Schema, and example files that are the test
  cases. The draft is in [#4](https://github.com/osdlc/sdlc/pull/4), under
  `mockups/0.1-ontology-modeling/sdlc-yaml/`.

## Context

`sdlc` 0.19 has a config file and no spec for it that stands apart from the code.

| Point          | `sdlc` 0.19                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------- |
| Where          | `sdlc.yaml` at the project root. `SDLC_CONFIG` points at another file.                      |
| Layers         | The project's file, `sdlc.local.yaml` beside it, and a file for the machine                 |
| Keys           | 34 top-level sections                                                                       |
| Contract       | A Zod schema in the code. There is no JSON Schema file. The convention text is 2,264 lines. |
| An unknown key | The loader warns once and drops it                                                          |
| A bad file     | An error, exit 14                                                                           |
| Trust          | The project's file names commands to run, so reading it is gated by repo trust (exit 21)    |
| Version        | The project's file states none. The machine file has an integer `version`.                  |

0.1 reads one fact from the file: where the entity documents are. The owner ruled on the layout on
2026-12-16, and the layout convention in [#5](https://github.com/osdlc/sdlc/pull/5) holds those
rulings. This record is about the file: its keys, and what a tool does with what it finds there.

## Decision

Adopt the draft spec as version 0. Its points:

| #   | Point               | Decision                                                                                                                                                                                                        | Status                                                 |
| --- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1   | The file            | `sdlc/sdlc.yaml`: YAML, UTF-8, a mapping or empty. Committed.                                                                                                                                                   | Ruled 2026-12-16                                       |
| 2   | Finding the project | The project root is the nearest folder, at or above the working directory, that holds `sdlc/sdlc.yaml`. Nothing else marks a project: not `.git`, not a folder of documents. `--project-root` skips the search. | Proposed                                               |
| 3   | The old place       | `sdlc.yaml` at the project root is not read. There is no fallback.                                                                                                                                              | Ruled 2026-12-16                                       |
| 4   | The keys            | One: `entities`, a string. Default `sdlc/entities`.                                                                                                                                                             | Default ruled. One key proposed.                       |
| 5   | An empty file       | Valid. Every key is at its default.                                                                                                                                                                             | Proposed                                               |
| 6   | A path              | From the project root, `/` between folders, relative, no `..`. Not absolute and not under `~`.                                                                                                                  | Machine paths ruled out 2026-12-16. The rest proposed. |
| 7   | The kinds           | Not in this file. The corpus root file, `<name>.corpus-schema.md` in the entity folder, says which kinds a project holds. Neither file repeats the other.                                                       | Proposed                                               |
| 8   | An unknown key      | Accepted, not read, and warned about once by name. Never an error.                                                                                                                                              | Proposed                                               |
| 9   | A reserved key      | The 34 top-level keys of 0.19 are accepted, not read, and not warned about.                                                                                                                                     | Proposed                                               |
| 10  | A bad value         | An error, one line each, as `<file>: <key>: <rule>`. The tool does not fall back to the default.                                                                                                                | Proposed                                               |
| 11  | Layers              | None. No local file and no machine file. `sdlc/.local/` is reserved, and version 0 writes nothing there.                                                                                                        | Folder ruled 2026-12-16. No local file proposed.       |
| 12  | Another location    | No `SDLC_CONFIG`. `--project-root` is the one way to point elsewhere.                                                                                                                                           | Proposed                                               |
| 13  | Trust               | No gate. The file names no command to run. A version that adds such a key brings the gate with it.                                                                                                              | Proposed                                               |
| 14  | A version marker    | None in the file. The schema's `$id` carries the version.                                                                                                                                                       | Proposed. See call 1.                                  |
| 15  | The check           | `sdlc config validate` checks a file against the spec. An invalid file exits 14.                                                                                                                                | Follows [D-7QKM](D-7QKM-the-commands-of-sdlc-0-1.md)   |
| 16  | The form            | `SPEC.md`, `sdlc.schema.json` in JSON Schema draft 2020-12, and `examples/`. A file named `ok-…` must pass, `warn-…` must pass with one warning, `bad-…` must fail.                                             | Proposed                                               |

The draft spec says `sdlc config check` and exit 1 in point 15's place. It changes to match once
[D-7QKM](D-7QKM-the-commands-of-sdlc-0-1.md) is ruled.

What the file looks like after `sdlc setup`:

```yaml
# yaml-language-server: $schema=https://raw.githubusercontent.com/osdlc/sdlc/main/schema/sdlc.schema.json
entities: sdlc/entities
```

## Why

- **One key, because 0.1 reads one fact.** A spec that lists 34 sections describes features 0.1
  does not have.
- **A warning for an unknown key, because files outlive tools.** A newer `sdlc` may have written
  the key. An error would stop an older tool on a file that is fine. This is also what 0.19's
  loader does.
- **Reserved keys, because of the migration.** After `sksizer/dev` moves, its `sdlc/sdlc.yaml`
  holds all 34 sections, and the core reads the same file. Those keys must pass without a wall of
  warnings, while a typo such as `entites` is still caught.
- **No fallback on a bad value.** A tool that quietly uses the default writes records in a folder
  the user did not pick.
- **No layers, because nothing differs by person yet.** The one setting that did, which model
  drafts, went away when drafting became a skill.
- **The kinds stay in the corpus root file.** Any corpus-schema tool can then read the model
  without `sdlc`, and the two files cannot disagree.

## Prior art

| System or pattern             | What it does                                                                           | Source                                                                                                      | Verdict                                                                        |
| ----------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `sdlc` 0.19 config            | The table under Context                                                                | `solutions/ontological/conventions/sdlc-yaml.md` and `lib/config/load.ts` in `sksizer/dev`, read 2026-12-16 | Borrow the unknown-key rule and exit 14. Leave the layers and the 34 sections. |
| `@osdlc/config-layers` 0.13.1 | Loads a project, local and machine file, with per-OS config folders and a `paths:` map | The package on npm                                                                                          | Not used in version 0, which has one file. It comes back with the layers.      |
| corpus-schema spec            | A corpus is marked by a root file that names its kinds. Its spec is prose plus cases.  | `packages/conformance/corpus-schema/SPEC.md` in `osdlc/osdlc`                                               | Adopt the form. Leave the kinds to it.                                         |
| The YAML language server      | Checks a file as it is typed when a comment on its first line names a JSON Schema      | The `$schema` comment, as in the example above                                                              | Adopt. The address does not answer until the schema is on `main`.              |

## Options considered

### Option A: bring 0.19's schema whole

- For: nothing to reserve, and `sksizer/dev` is covered on day one.
- Against: 34 sections for features 0.1 lacks. The contract is Zod in code, so a JSON Schema
  would have to be generated and kept in step. A stranger reads 2,000 lines to set one key.

### Option B: one key, and an unknown key is an error

- For: a typo cannot pass.
- Against: the file of `sksizer/dev` fails after its migration, and any file a newer `sdlc` wrote
  fails on an older one.

### Option C: one key, reserved keys, an unknown key warns (chosen)

- For: small, catches a typo, and reads a file that holds later settings.
- Against: the reserved list is a second place that knows 0.19's key names. It needs a change
  when 0.19 adds or renames a top-level key.

### Option D: no config file in 0.1

The entity documents are always in `sdlc/entities`, and that folder's root file marks the project.

- For: nothing to specify. One file fewer.
- Against: the owner ruled that the config is `sdlc/sdlc.yaml`. A repo could not move its
  documents. The first later key would have to introduce the file and the marker together.

## Consequences

- The spec, the schema and the examples move out of the mockup folder to a home of their own in
  `osdlc/sdlc`. The schema has to be at the address the first line of the file names.
- `sksizer/dev` moves `sdlc.yaml` to `sdlc/sdlc.yaml` in its one migration. Its file was checked
  against the draft schema and passes with no warning.
- Each later stage that adds a key writes the key into the spec first, and takes it off the
  reserved list.
- The example files become the config cases of the black-box suite.
- This is the task "write the starter spec for `sdlc.yaml`" of the first-release milestone in
  `sksizer/dev`.

## Open questions

Calls for the owner, each with a recommendation.

| #   | Call                                                                                                                         | Recommendation                                                                        |
| --- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 1   | Does a file state its spec version?                                                                                          | No key. The schema's `$id` carries it, and the tool knows which it reads.             |
| 2   | Where do the spec, schema and examples live in `osdlc/sdlc`, and is the schema address on `main` or on a tag?                | `spec/sdlc-yaml/`, with the schema also at `schema/sdlc.schema.json` on `main`.       |
| 3   | Does setup make a folder for each chosen kind, with a `.gitkeep`, or does the first `create` make it?                        | Setup makes them. Both work with corpus-schema 0.9.0.                                 |
| 4   | Does 0.1 read `mcp.deny`, a reserved key that hides a command from agents?                                                   | Not yet. It stays reserved until someone needs it.                                    |
| 5   | A later version may hold several corpora. Does `entities` become a list?                                                     | No. A list would be a new key, and `entities` stays the one-folder form.              |
| 6   | The machine file becomes `<config-home>/sdlc/sdlc.yaml` when it comes over. Does `@osdlc/config-layers` let the name change? | Not checked. It does not block version 0.                                             |
| 7   | Who keeps the reserved list in step with 0.19?                                                                               | A test in `sksizer/dev` that checks its own `sdlc.yaml` against the published schema. |

## Notes

- The draft schema was checked against its example files, and each gives the result its name
  says. No tool reads the spec yet.
- The layout convention in [#5](https://github.com/osdlc/sdlc/pull/5) is where the folder, the
  `.local` rules and the way paths are written are decided. This record repeats none of it beyond
  the file's place.
