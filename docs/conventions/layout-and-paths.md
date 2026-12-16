# Repo layout and paths

|          |                                                                                    |
| -------- | ---------------------------------------------------------------------------------- |
| Status   | Draft. The owner's rulings so far are listed below; the rest is proposed.          |
| Settles  | Which folders and files `sdlc` uses in a repo, and how a path is written           |
| Based on | A review of `sdlc` 0.19 in `sksizer/dev`, at `a7c43ee643`, on 2026-12-16           |
| Used by  | The `sdlc.yaml` spec of the 0.1 mockup, [#4](https://github.com/osdlc/sdlc/pull/4) |

Part 1 is what `sdlc` 0.19 does today. Part 2 is the convention. Part 3 lists the calls still to
make.

## Terms

| Term         | Means                                                                  |
| ------------ | ---------------------------------------------------------------------- |
| Project root | The folder that holds `sdlc/sdlc.yaml`                                 |
| sdlc folder  | `sdlc/`, at the project root: everything `sdlc` keeps in the repo      |
| Local folder | `sdlc/.local/`: what is one person's or one machine's, never committed |
| Project path | A path from the project root, the same on every machine                |
| Machine path | A path that is a fact about one machine: absolute, or under `~`        |

## Ruled by the owner

| Date       | Ruling                                                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-16 | Entity documents default to `sdlc/entities`, apart from a repo's existing documents.                                     |
| 2026-12-16 | Machine paths are kept out of repo-level files.                                                                          |
| 2026-12-16 | Desktop state is kept to a minimum.                                                                                      |
| 2026-12-16 | The config file is `sdlc.yaml`, inside `sdlc/`, so a file finder finds it by name.                                       |
| 2026-12-16 | The local folder is inside `sdlc/`, as `.local`, so all of `sdlc` is in one place. Its config file is `sdlc.local.yaml`. |
| 2026-12-16 | No backwards compatibility with the layout of 0.19. `sksizer/dev` moves in one migration.                                |

## Part 1: what sdlc 0.19 does today

### Where things are

| What                | Where                                                       | Committed     | Can it move?                                |
| ------------------- | ----------------------------------------------------------- | ------------- | ------------------------------------------- |
| Project config      | `sdlc.yaml`, at the project root                            | Yes           | `SDLC_CONFIG` names another file            |
| One person's config | `sdlc.local.yaml`, beside it                                | No            | Follows `SDLC_CONFIG`                       |
| Machine config      | `<config-home>/sdlc/config.yaml`                            | Not in a repo | `SDLC_MACHINE_CONFIG`                       |
| Entity documents    | `docs/planning/<kind>/`                                     | Yes           | No. The path is spelled in 59 source files. |
| Checks and gates    | `sdlc/quality/`                                             | Yes           | `quality.definitions`                       |
| Check scripts       | `.sdlc/checks.d/`                                           | Yes           | `quality.checks_dir`                        |
| Skill extensions    | `.sdlc/skill-ext/`                                          | Yes           | No                                          |
| Markdown lint base  | `.sdlc/rumdl.base.toml`                                     | Yes           | No                                          |
| Run-time state      | The rest of `.sdlc/`: more than 30 names                    | No            | No                                          |
| Task worktrees      | `.sdlc/worktrees/`                                          | No            | No                                          |
| Agent log           | Under `.sdlc/`, or a tracked folder, or outside the project | Either        | `log.store`                                 |
| Docs site           | `site/`                                                     | Yes           | `docs_site`                                 |

The state in `.sdlc/` is that of the main checkout, so every worktree shares it. A nested project
has a `.sdlc/` of its own.

### How a config value writes a path

| Form                                   | Keys that use it                                                                                             | Rule today                                                                      |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| From the project root                  | `docs_site`, `quality.definitions`, `quality.checks_dir`, `customs.state`, `orchestrator.review.rubric_path` | Said in each key's own text. Two of the five say "inside the project".          |
| `~`, or absolute                       | `paths.*`, `repos`, `checkout.layout`, `log.store.path`                                                      | `log.store.path` is taken only from `sdlc.local.yaml`                           |
| A named token, `{name}`                | `repos`, `checkout.layout`, `log.store.path`                                                                 | Names come from the `paths:` map. An unknown name is an error.                  |
| A command or a path, told apart by `/` | `customs.binary`                                                                                             | With a `/` it is a path from the project root. With none it is found on `PATH`. |
| A glob                                 | `verify.exclude`, `local_ci.checks[].paths`                                                                  | What the glob is matched from is not stated                                     |

The `paths:` map is the one shared device. It names a folder once, `dev: ~/Developer`, and other
keys write `{dev}`. The machine file's entry wins over the project's, "since a directory is a fact
about a machine".

### How the project is found

The markers are as the decision `D-JLKF` in `sksizer/dev` records them. All three finders are still
in the source.

| Finder                                | Marker                                   |
| ------------------------------------- | ---------------------------------------- |
| `resolveProjectRoot`, the config's    | The nearest `sdlc.yaml`                  |
| The dashboard's `findProjectRoot`     | `.sdlc/`, `sdlc.yaml` or `docs/planning` |
| The lease runtime's `findProjectRoot` | `.sdlc/` alone                           |

That decision, still proposed, counts about 1,100 uses of a bare
`projectRoot` string and proposes one object for a project and one finder.

### Libraries that already hold part of this

| Library                       | Holds                                                                                |
| ----------------------------- | ------------------------------------------------------------------------------------ |
| `@osdlc/config-layers` 0.13.1 | The project, local and machine files, the config folder of each OS, the `paths:` map |
| `@osdlc/path-guard` 0.3.1     | The check that a path from a root stays inside it, symlinks included                 |

### What does not line up

| #   | Today                                                                                                     | Cost                                                                                                                    |
| --- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 1   | `.sdlc/` holds ignored state and committed files. `.gitignore` ignores it, then lets three names back in. | Whether a file is shared depends on a list in `.gitignore`. Three files under `.sdlc/runs/` are tracked though ignored. |
| 2   | Committed files have three homes: `sdlc/quality`, `.sdlc/checks.d` and `docs/planning`.                   | No one answer to "where does sdlc keep its things"                                                                      |
| 3   | The entity folder cannot move.                                                                            | A repo with its own `docs/planning` has no way out                                                                      |
| 4   | "From the project root" and "inside the project" are stated key by key.                                   | Three of five keys do not say "inside". Nothing says it once.                                                           |
| 5   | Path keys are named five ways: `_dir`, `_path`, `path`, a plain noun, `layout`.                           | A reader cannot tell a path key by its name                                                                             |
| 6   | Three finders use three sets of markers.                                                                  | The same folder can be a project to one command and not to another                                                      |
| 7   | A nested `sdlc.yaml` means two things: a project of its own, and an override of `verify` for a subtree.   | The two readings can disagree on one file                                                                               |

## Part 2: the convention

### The layout

```
<project root>/
  sdlc/                    the sdlc folder
    sdlc.yaml              the project's config         committed
    entities/              the entity documents         committed
    quality/               checks and gates, later      committed
    .local/                the local folder             never committed
      sdlc.local.yaml      one person's config
      .gitignore           one rule, `*`
```

The repo's root gains one entry. Outside the repo there is the machine file, when it comes.

### Rules

| #   | Rule                                                                                                                                |
| --- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Everything `sdlc` keeps in a repo is under `sdlc/`. The folder's name is fixed: no key moves it.                                    |
| 2   | `sdlc/sdlc.yaml` marks the project root. It is the only marker, and one finder reads it.                                            |
| 3   | Everything under `sdlc/` is committed, except `sdlc/.local/`. Nothing under `sdlc/.local/` is committed.                            |
| 4   | `sdlc/.local/` ignores itself, with a `.gitignore` that holds `*`. `sdlc` never edits the repo's own `.gitignore`.                  |
| 5   | `sdlc/.local/` is safe to delete. It holds what can be asked again or built again. What has to last is committed, or on the remote. |
| 6   | A folder under `sdlc/` is named for what it holds, as a plural noun: `entities`, `kits`.                                            |
| 7   | A key may move one folder's content out of `sdlc/`, as `entities` does. No key moves the config file or the local folder.           |
| 8   | `sdlc` writes nowhere else in the repo, except a file the user asks for by name: `.mcp.json`, or the skill of a coding agent.       |
| 9   | A nested `sdlc/sdlc.yaml` is a project of its own. Overrides for a subtree are a later matter and get another name.                 |

Rule 5 follows from the owner's aim to keep desktop state small. It is a limit on later work: each
kind of state 0.19 keeps in `.sdlc/` needs a home that fits it.

| In `.sdlc/` today                                                    | Lost if deleted | Under rule 5                                                       |
| -------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------ |
| Caches: quality baselines, the plugin copy, PR check records         | No              | `sdlc/.local/`                                                     |
| Records: the usage ledger, the agent log, PR evidence, receipts      | Yes             | Committed or on the remote if they matter. If not, they are cache. |
| Control state: `pause.json`, `cooldowns.json`, schedules, PR cursors | Yes             | The remote, as leases already are, in git refs                     |
| Work in progress: `worktrees/`                                       | Yes             | Branches pushed early, so a worktree can be built again            |
| Committed by exception: `checks.d/`, `skill-ext/`, `rumdl.base.toml` | They are in git | `sdlc/`                                                            |

### Paths in a config file

| #   | Rule                                                                                                                                                           |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | There are two kinds of path value: a project path and a machine path. Each key takes one kind, and its text says which.                                        |
| 2   | A project path is from the project root. It has `/` between folders on every platform, no leading `/` or drive letter, no `..`, no `~`, and no `/` at the end. |
| 3   | A project path must stay inside the project. The check follows symlinks, through `@osdlc/path-guard`.                                                          |
| 4   | A machine path is absolute or starts with `~`. It is never taken from `sdlc/sdlc.yaml`. It is taken from the local file and the machine file.                  |
| 5   | So the committed file holds project paths alone, and reads the same on every machine.                                                                          |
| 6   | Version 0 has no key that takes a machine path, and no tokens. The `{name}` form of 0.19's `paths:` map is kept for when machine folders come over.            |
| 7   | A key that holds a folder is a noun for what the folder holds. A key that holds a file ends in `_file`. No key ends in `_dir` or `_path`.                      |
| 8   | A glob is from the project root and follows the rules of a project path.                                                                                       |

The one path key of version 0:

| Key        | Kind         | Default         |
| ---------- | ------------ | --------------- |
| `entities` | Project path | `sdlc/entities` |

### Paths in output and in prose

| Where                        | Form                                                                   |
| ---------------------------- | ---------------------------------------------------------------------- |
| What a command prints        | From the project root, with `/`: `sdlc/entities/terms/TM-9BXC-loop.md` |
| JSON output                  | The same, in a field named `path`. Never absolute.                     |
| A doc or a message, a folder | With `/` at the end: `sdlc/entities/`                                  |
| A doc or a message, a file   | With no `/` at the end                                                 |
| A link from record to record | By id, not by path. The corpus-schema spec owns that.                  |

### What 0.1 needs of this

- `sdlc/sdlc.yaml`, and the key `entities`.
- `sdlc/entities/`.
- A skill file for the user's coding agent, outside `sdlc/`, where that agent looks for it.
- Nothing in `sdlc/.local/`. 0.1 writes no state, has no local config and reads no machine file.

## The migration of sksizer/dev

On the owner's ruling there is no period in which both layouts work. `sksizer/dev` moves in one
migration, and 0.1 reads the new layout alone. None of this blocks 0.1.

| Today                               | Becomes                       | Size                                                                                                             |
| ----------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `sdlc.yaml`, at the project root    | `sdlc/sdlc.yaml`              | Medium. The path is pinned in the config loader.                                                                 |
| `sdlc.local.yaml`, beside it        | `sdlc/.local/sdlc.local.yaml` | Small, with the move above                                                                                       |
| `docs/planning/`                    | `sdlc/entities/`              | Large. 59 source files spell the path, and every doc link moves.                                                 |
| `.sdlc/checks.d/`                   | `sdlc/checks/`                | Small. The key `quality.checks_dir` exists.                                                                      |
| `.sdlc/skill-ext/`                  | `sdlc/skill-ext/`             | Small                                                                                                            |
| `.sdlc/rumdl.base.toml`             | `sdlc/rumdl.base.toml`        | Small. The root `.rumdl.toml` names it.                                                                          |
| `sdlc/quality/`                     | Stays                         | None                                                                                                             |
| The rest of `.sdlc/`                | `sdlc/.local/`                | Medium. 29 source files reach it through one helper, `runtimeStateDir`. About 28 lines spell `.sdlc` themselves. |
| The `.gitignore` block for `.sdlc/` | Gone                          | After the moves above                                                                                            |
| Three finders                       | One                           | Part of `D-JLKF`                                                                                                 |

Two things are not part of the move itself:

- Making `sdlc/.local/` safe to delete. The move renames the folder. Giving the records, the
  control state and the worktrees a home that lasts is later work, by the table under rule 5.
- Other repos that use 0.19. None is known besides `sksizer/dev`. If one exists it needs the same
  migration, as a command or by hand.

## Part 3: the calls still to make

| #   | Question                                                                                                  | Recommendation                                                                                    |
| --- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| 1   | Is "safe to delete" a rule for `sdlc/.local/`, or an aim?                                                 | A rule for new work. For what comes over from 0.19, an aim until each kind of state has a home.   |
| 2   | When does `sksizer/dev` migrate?                                                                          | Once this convention is accepted, as one task of its own. 0.1 does not wait for it.               |
| 3   | Is the migration a command, `sdlc migrate layout`, or done by hand once?                                  | By hand, if `sksizer/dev` is the only repo on 0.19. A command is worth it only for a second repo. |
| 4   | The machine file becomes `<config-home>/sdlc/sdlc.yaml`. Does `@osdlc/config-layers` let the name change? | Not checked.                                                                                      |
| 5   | The naming rule for path keys: a noun for a folder, `_file` for a file.                                   | Yes. A 0.19 key takes its new name when it comes over, not before.                                |
| 6   | Does a command print paths from the project root? corpus-schema prints them from the corpus folder.       | From the project root. `sdlc` rewrites what corpus-schema reports.                                |
| 7   | Does this become a decision record in `sksizer/dev` too?                                                  | Yes, one that points here, so the migration and later 0.19 work follow the same rules.            |
