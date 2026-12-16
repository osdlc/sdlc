# Mockup: sdlc 0.1, ontology modeling

What the first version of `sdlc` would be, shown as one walk through a made-up project. 0.1 does
one thing: it lets a project model what its product is, in files the repo owns, and lets people and
agents read that model. It comes with a starter spec for `sdlc.yaml`.

Nothing here runs `sdlc`. The terminal output is written by hand.

## Open it

Open [index.html](index.html) in a browser. It needs no server. The arrow keys move between steps,
`T` switches the theme, and `#6` at the end of the address opens step 6.

| File                                                     | What                                                                            |
| -------------------------------------------------------- | ------------------------------------------------------------------------------- |
| [index.html](index.html)                                 | The page: a terminal on the left, the model and the repo on the right           |
| [steps.js](steps.js)                                     | The steps as data: the terminal lines, the files written, the records and links |
| [sdlc-yaml/SPEC.md](sdlc-yaml/SPEC.md)                   | The starter spec for `sdlc.yaml`, version 0                                     |
| [sdlc-yaml/sdlc.schema.json](sdlc-yaml/sdlc.schema.json) | Its JSON Schema                                                                 |
| [sdlc-yaml/examples/](sdlc-yaml/examples/)               | Files that must pass, warn or fail                                              |

![Step 6: capabilities, linked to the product and to the drivers](shots/step-06-light.png)

More: [step 4, `sdlc.yaml`](shots/step-04-light.png) and [step 9, in the dark theme](shots/step-09-dark.png).

## The walk

| Step | The user                                | What it shows                                                                     |
| ---- | --------------------------------------- | --------------------------------------------------------------------------------- |
| 1    | Installs from npm                       | A command with no project says to run `sdlc setup`                                |
| 2    | Runs `sdlc setup`                       | Three questions: the name, one line, the kinds                                    |
| 3    | Agrees to the plan                      | Eight files on a branch. The product is the first record.                         |
| 4    | Checks `sdlc.yaml`                      | The starter spec: one key, a warning for an unknown key, an error for a bad value |
| 5    | Adds drivers                            | Why the product exists. A value the kind does not list is refused.                |
| 6    | Adds capabilities                       | What the product does, linked to its product, a driver and a parent               |
| 7    | Adds a principle, a term and a decision | The rest of the context                                                           |
| 8    | Runs `sdlc validate`                    | A broken link is named by file, field and rule                                    |
| 9    | Lists, and moves a state                | The same four verbs for every kind                                                |
| 10   | Registers the MCP server                | An agent reads the same model. Writes are not offered.                            |
| 11   | Runs `sdlc --help`                      | The whole of 0.1                                                                  |

## What is real

- The records. The files of the last step validate with `@osdlc/corpus-schema` 0.9.0 against
  `@osdlc/corpus-profile-sdlc` 0.2.0, and so do the files after steps 3, 5, 6 and 7.
- The messages of `sdlc validate` in step 8, and the refusal in step 5. They are the wording
  corpus-schema prints today.
- The schema for `sdlc.yaml`. Each example file gets the result its name says, and the `sdlc.yaml`
  of `sksizer/dev` passes with no warning.

## What it proposes

Each of these is a call for the owner. The design in `docs/first-release.md` says the same for
some; where they differ, this mockup is the later one.

| #   | Proposal                                                                                                           |
| --- | ------------------------------------------------------------------------------------------------------------------ |
| 1   | The version is 0.1.0, not 0.19.0. The tool starts its own numbers in this repo.                                    |
| 2   | Every kind has four verbs: `create`, `get`, `list`, `update`. `create` takes the title and one flag for each link. |
| 3   | `sdlc setup` asks three questions, shows the files, and writes on a branch named `sdlc/setup`.                     |
| 4   | Each kind folder gets a `.gitkeep`, since a kind counts only when its folder exists.                               |
| 5   | `sdlc.yaml` has one key, `corpus`. The corpus root file names the kinds. Neither file repeats the other.           |
| 6   | An unknown key in `sdlc.yaml` is a warning. A bad value is an error. A key of `sdlc` 0.19 passes in silence.       |
| 7   | `sdlc mcp register` writes `.mcp.json` with `--read-only`.                                                         |

## What it found

| #   | Finding                                                                                                                     | Effect                                                                                                                                          |
| --- | --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | The profile has no typed link from a capability to the driver it answers. The mockup uses `related`, a list of plain links. | The step from why to what is the centre of the model, and nothing checks that the link names a driver. It may need a field of its own.          |
| 2   | The profile makes `related` hold a bare id, `[[DR-3QX9]]`, and corpus-schema warns on a bare id in a field with no `x-ref`. | A capability with a `related` link cannot be written without a warning, and fails under `--strict`. The profile or the validator has to change. |
| 3   | `sdlc` 0.19 has no `corpus` key: the folder is fixed as `docs/planning`. It warns on a key it does not know.                | A file written by 0.1 works in 0.19, with one warning, as long as the folder is the default.                                                    |

## What it fakes

- Every `sdlc` command and its output, except the wording named above.
- The ids. They are in the form the tool mints, picked by hand.
- The count of 14 MCP tools: `get` and `list` for six kinds, `validate` and `config check`.
- The schema address in the first line of `sdlc.yaml`. No file is there yet.
