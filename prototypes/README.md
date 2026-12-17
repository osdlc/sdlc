# Prototypes

Small, runnable sketches of the [first release](../docs/first-release.md). Each one shows one part
of what the tool will do, on the published libraries, before the real code is written. Together
they are the steps to the release, in order.

| #   | Prototype                   | Shows                                                                                                        | Steps it rehearses |
| --- | --------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------ |
| 1   | [The corpus](01-corpus/)    | The files `sdlc setup` leaves, and what the published libraries already do with them                         | 2, 3               |
| 2   | One command, three surfaces | `sdlc product list` declared once, then run as a CLI command, an MCP tool and an HTTP call                   | 5, 6               |
| 3   | The entity commands         | Create, get, list and update for any kind, written once; id minting; finding the project by `sdlc/sdlc.yaml` | 4, 5               |
| 4   | Setup and the wizard        | The questions, the plan and the apply. It ends with the corpus of prototype 1.                               | 6, 7               |
| 5   | A black-box case            | One case as data, and a runner that checks it through the CLI and through MCP                                | 8                  |
| 6   | Install and run             | The tool packed, installed on a clean folder and run from start to end                                       | 9, 10, 11          |

The step numbers are those of [the design](../docs/first-release.md#steps).

## Rules for a prototype

- It is thrown away. The real tool imports nothing from here.
- It uses the published `@osdlc` libraries, at exact versions.
- `sh run.sh` runs it from start to end and changes no file that is checked in.
- Its README says what it shows, what it found, and what it fakes.
