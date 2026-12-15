# xuriv

Lint-style alarm audit checks for calendar files, implemented in TypeScript with zero dependencies.

Alarm audit checks for calendar files (typescript, single file, no dependencies)

## Documentation

- [Usage](./USAGE.md)
- [Design](./DESIGN.md)
- [Releases](https://github.com/tahuq/xuriv/releases)
- [Wiki](https://github.com/tahuq/xuriv/wiki)

## Quick start

```sh
npx xuriv sample.ical
```

From code:

```ts
import { run } from "./index";

process.exitCode = run(["--apply", "sample.ical"]);
```

Returns 0 if nothing was found, 1 if any check failed, 2 if the input could not be read.

## The problem

What goes wrong in practice: VTIMEZONE blocks can disagree with the current IANA rules; and separately, UID collisions make clients merge unrelated events.

## Setup

```sh
npm install github:tahuq/xuriv
```

Zero dependencies; requires Node 20 or newer.

## Checks

- All-day events use DATE values, not midnight date-times.
- Lines longer than 75 octets must be folded.
- Recurrence rules with time zones expand differently across DST changes.

## Command-line options

| Option | Effect |
|---|---|
| `--json` | emit a JSON array of findings |
| `--from-stdin` | take input on standard input |
| `--stop` | halt after the first failing check |

## Not supported

Pathological inputs may be slow; correctness wins.

## Common questions

**Same input, same output?**
Yes, byte for byte.

**Does it touch the original calendar files?**
Never. Fixes, if requested, go to a new file.

**Why not a full framework?**
This is meant to be dropped into a script without adding a dependency tree.


## Reporting issues

Open an issue with the smallest event that shows the problem.

## Reference

VTIMEZONE blocks can disagree with the current IANA rules. UID collisions make clients merge unrelated events. All-day events use DATE values, not midnight date-times. Lines longer than 75 octets must be folded. Recurrence rules with time zones expand differently across DST changes. Exceptions to a recurrence are stored as separate RECURRENCE-ID events.

## Example run

```
[WARN] xuriv event=1 VTIMEZONE blocks can disagree with the current IANA rules
[WARN] xuriv event=2 UID collisions make clients merge unrelated events
[OK] xuriv event=3 all-day events use DATE values, not midnight date-times
[OK] xuriv event=4 lines longer than 75 octets must be folded
[OK] xuriv event=5 recurrence rules with time zones expand differently across D
```

## How it is tested

Tests run every check against small inputs and compare the result with a golden file. Regressions get a new golden file.

## Principles

Results on stdout, errors on stderr. Unclear input is flagged rather than interpreted. Fails closed; options open it up.

## Releases

- 0.1.0 published as a GitHub release.
