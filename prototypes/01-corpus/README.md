# Prototype 1: the corpus

What a project holds after `sdlc setup`, written by hand, and what the published libraries already
do with it. No `sdlc` code is involved: the commands are those of `@osdlc/corpus-schema` 0.9.0,
against `@osdlc/corpus-profile-sdlc` 0.2.0.

```sh
npm install
sh run.sh
```

[transcript.txt](transcript.txt) is the output of that run.

## The project

[my-repo/](my-repo/) is a made-up product, Trailhead, with one record of each of the six kinds.

| File                                                                                                                                           | What                                                   |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| [sdlc/sdlc.yaml](my-repo/sdlc/sdlc.yaml)                                                                                                       | Marks the project. One key, `entities`.                |
| [entities.corpus-schema.md](my-repo/sdlc/entities/entities.corpus-schema.md)                                                                   | Marks the corpus. Names the profile and the six kinds. |
| [products/](my-repo/sdlc/entities/products/), [drivers/](my-repo/sdlc/entities/drivers/), [capabilities/](my-repo/sdlc/entities/capabilities/) | The product, why it exists, and what it does           |
| [principles/](my-repo/sdlc/entities/principles/), [terms/](my-repo/sdlc/entities/terms/), [decisions/](my-repo/sdlc/entities/decisions/)       | How it is built, its words, and what was decided       |

## What it found

| #   | Step of the run | Finding                                                                                                                                  | What it means for the release                                                                                                             |
| --- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | 2               | The corpus validates with nothing but the root file and the records.                                                                     | The layout works: `sdlc/entities/` with a root file and a folder for each kind.                                                           |
| 2   | 3, 4            | `corpus-schema new --json` writes one valid record of any kind, or nothing.                                                              | Create is a call to the library. `sdlc` adds the id, the slug in the file name, the date and the first state.                             |
| 3   | 5               | A state the kind does not list is an error. Nothing limits which state follows which.                                                    | As the design proposes.                                                                                                                   |
| 4   | 6               | A link to a record that does not exist is an error that names the field and the kind.                                                    | Link checking is done.                                                                                                                    |
| 5   | 7               | A principle may name a standard only when that standard exists. The field is no error by being there.                                    | Nothing to narrow. The link stays as the profile has it.                                                                                  |
| 6   | 8               | With the profile not installed in or above the project, the corpus does not load: `package @osdlc/corpus-profile-sdlc is not installed`. | Open question 1 is real. A globally installed `sdlc` needs a ruling before validation is built.                                           |
| 7   | 9               | A kind counts only when its folder exists, and git does not keep an empty folder. A `.gitkeep` is enough.                                | Setup writes a `.gitkeep` in each kind folder, or create makes the folder.                                                                |
| 8   | 10              | `corpus-schema types` exists, so the type generator of the design is mostly built. It gives `unknown` for `state`, `created` and `kind`. | The profile writes those fields with `$ref`, which the generator does not follow. Either it learns to, or the profile says them in place. |

## What it fakes

- The files were written by hand. Nothing here is the wizard.
- The ids are `0001`. The tool mints four characters.
- `sdlc/sdlc.yaml` is read by nothing yet.
