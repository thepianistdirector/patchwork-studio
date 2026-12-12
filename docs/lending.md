# One sewing machine, two borrowers

A volunteer at the Saturday repair club wants to know who has the sewing machine and when it should come back. Use imaginary names for this exercise.

For a CSV, two counters and a SQLite restore, start with the [two-desk rehearsal](handoff.md). The smaller example below lets you edit a form and carry away a single HTML file.

## Try the browser example in draft #113

[Follow the browser walkthrough](https://github.com/thepianistdirector/patchwork-studio/blob/7a301a0262a195fd773b2900715b544384ba548f/examples/lending-desk/README.md) at the tested revision. In a fresh clone, fetch the draft explicitly.

```sh
git fetch --no-tags origin refs/pull/113/head
git switch --detach 7a301a0262a195fd773b2900715b544384ba548f
```

Build the editor, open the local page and check out the sewing machine. Close the editor and run the exported file on a different local port. Rename the desk in the HTML and verify the loan survives. The example uses browser storage. Use the README quickstart in a separate directory for the structural exercise.

## Try the design today

Follow the [quickstart](../README.md#check-a-field-in-a-development-checkout). The [sample](check-loan.mjs) declares a Loans table and a checkout form. A project file describes an app. It contains no loan records.

1. Run `node docs/check-loan.mjs`. The first check deliberately uses the string `"yes"` for a setting that takes a boolean. The path points to the first field of the first table. The second check uses `true`.
2. Rename Item to Equipment. Leave `f1` intact. The form uses that ID to refer to the field even after a rename.
3. Add `{ id: "f3", label: "Due date", type: "date", required: true }` to the fields array and append `"f3"` to the form’s field IDs. Rerun the command. The final line should still say `OK: Tool library`.
4. Try a missing ID in the form. The structural check can still pass. That gap is the reason for [PS-Q13](https://github.com/thepianistdirector/patchwork-studio/issues/21).

## What the finished workflow must prove

| Action | Evidence to keep |
| --- | --- |
| Pick Item, Borrower and Due date visually. Preview the form. | Labels and order match the saved design. |
| Leave Borrower blank and submit. Type River and try again. | Focus moves to a useful correction. No partial row appears. One valid loan survives a restart. |
| Try lending the same machine to Ash. Return it and retry. | The second checkout initially fails. After return, Ash is the sole active borrower. |
| Export, inspect the source and start a fresh copy with Studio absent. | Preview data stays behind. Replay the same inputs and compare persisted rows and errors. |
| Edit the form title in the exported source and restart. | The title changes and Ash still has the machine. |

This is the acceptance scenario for [the lending template](https://github.com/thepianistdirector/patchwork-studio/issues/106). It depends on linked records, local dates and preview/export parity. A single-browser example cannot establish atomic behavior across users. The [release plan](../ROADMAP.md) starts with volunteer shifts to prove that harder guarantee on both databases.
