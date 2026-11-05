# Task switching acceptance - October 28, 2026

## Result

Fifteen focused browser checks passed in the hidden embedded browser at http://localhost:5173/today, including switching during a real pending Save. No application, configuration, migration or test source was modified.

## Development task added

The user requested a second task for testing. The API has no create-task endpoint, so one row was inserted into the local Docker PostgreSQL database using the original task's household, assignee and project. No existing row was changed by this setup.

- Task A: `40000000-0000-0000-0000-000000000001`, Replace HVAC air filter this weekend.
- Task B: `3bd97b94-3ea5-4cc8-8bc9-5f60857d9bcf`, Check smoke alarm batteries (switching test).
- B is open, scheduled for October 28, 2026, assigned to Alex in Home maintenance, with instructions identifying it as a development task for testing switching.
- B remains available for future development testing.

## Passed browser checks

1. Viewing A, select B: B opens immediately in viewing mode.
2. Editing B unchanged, select B again: editor remains open without a prompt.
3. Editing B unchanged, select A: switches immediately to A in viewing mode.
4. Change A's title, select A again: preserves the exact draft and edit mode without prompting.
5. With A's title dirty, select B: opens discard confirmation and retains A's draft.
6. Modal Cancel: stays on A with its exact title draft.
7. Request B again and choose Discard: switches to B in viewing mode with B's own values.
8. Return to A and enter Edit: original title appears; discarded draft is absent.
9. Change only A's instructions and select B: prompts.
10. Escape dismisses that confirmation and preserves A's instructions draft.
11. Undo the instructions edit, then select B: switches without confirmation, showing that restored content is clean.
12. During B's pending Save, click A: remains on B's saving editor, with no discard prompt.
13. During B's pending Save, click B's own row: leaves the pending editor intact without prompting.
14. Once Save completes, B remains selected in viewing mode; the attempted switch was not deferred until completion.
15. Select A after successful Save: switching works again and shows A's original data.

## Pending-Save method and cleanup

A PostgreSQL transaction held a row lock on B only, slept for 45 seconds, then rolled back automatically. While the lock was held, the browser submitted a temporary title edit to B. The visible Saving changes overlay and disabled controls established that the request was pending. Both task-row clicks were exercised during that interval. The lock session completed with ROLLBACK and exit 0.

After Save completed, the browser selected A and invoked B's update-notification Undo to restore B. A remained selected. Final API comparison confirmed A is byte-equivalent after JSON serialization to its captured baseline, including version 56. B matches its initial API data except for version, which advanced from 0 to 2 through Save and Undo. Both tasks remain open. No completion action was submitted.

The first comparison script mistakenly treated a PowerShell array serialization envelope as the task list and reported null task versions. Correcting extraction from the captured response's value array produced the successful full comparisons above; this was a diagnostic-script issue, not an application failure.

## Evidence and limits

- Browser warning/error log query returned no entries.
- Accessibility snapshots established the transitions; screenshots capture pending Save and final restored state.
- Evidence directory: C:/Users/alant/.codex/visualizations/2026/10/28/01a18434-3253-7302-8bfa-e388bab9a48a/.
- Files: switch-tasks-before.json, switch-task-b-before.json, switch-tasks-after.json, task-switch-pending-save.png, task-switch-final.png.
- Not exercised: failed Save recovery, formatting-only or combined edits through task selection, modal overlay/X dismissal specifically during task switching, and cross-household selection. Earlier Close/Cancel tests cover some shared-guard behavior but do not establish these task-switch-specific cases.
- No standalone browser windows, code edits, staging, commit or push.
