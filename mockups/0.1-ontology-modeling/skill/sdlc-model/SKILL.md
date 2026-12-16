---
name: sdlc-model
description: Draft records for a product model kept with sdlc (drivers, capabilities, principles, terms, decisions) from what the repo and the user say, and write them as drafts for a person to review. Use when the user asks to model the product, to propose drivers or capabilities, or to record a decision.
---

# Model a product with sdlc

You propose records, the user picks, and `sdlc` checks and writes them. Never edit a file under
`sdlc/entities/` by hand.

## Steps

1. Read the model. Run `sdlc product list --json`, then `sdlc <kind> list --json` for each kind
   the request touches. Read `README.md` and the code only as far as the request needs.
2. Read the kind's fields: `sdlc <kind> create --help`.
3. Propose at most five records. Give each a title, one sentence, and its links. Use the project's
   own words: `sdlc term list`. Leave out a record that repeats one in the model.
4. Ask the user which to keep. Write nothing before they answer.
5. Write each one they keep:
   `sdlc <kind> create "<title>" <one flag per link> --draft --provenance skill:sdlc-model`.
   `--draft` marks the record as waiting for a person.
6. If `sdlc` refuses a record, fix the field it names and try once more. If it refuses again,
   show the user the message.
7. Run `sdlc validate`. Report the ids you wrote, and say they wait in `sdlc review`.

## Rules

- A driver is a reason the product exists, not a feature. A capability is one thing the product
  does, said from the side of the person who uses it.
- Link every capability to its product and to the driver it answers.
- Do not change a record's state unless asked.
- Never run `sdlc review approve`. Signing off is the user's.
