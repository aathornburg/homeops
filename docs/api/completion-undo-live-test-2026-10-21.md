# Completion and Undo live verification - October 21, 2026

The assistant executed 13 scenario groups against the running local Vite frontend and Spring Boot API. All passed after correcting two test-harness assumptions. No application, configuration, or repository test code was changed.

## Environment and method

- Frontend: http://localhost:5173/today; API: http://localhost:8080.
- Isolated headless Chromium with Playwright; desktop viewport 1440x1000 and mobile Today viewport 390x844.
- Actual UI clicks, real POST responses, independent task GETs, list membership, reload persistence, and API negative cases were checked.
- Network failures were injected into the isolated browser. The user's API and Vite processes were not stopped or restarted.
- Task: `40000000-0000-0000-0000-000000000001`, "Replace HVAC air filter this weekend", in household `10000000-0000-0000-0000-000000000001`.
- Repository HEAD: `70a5049b1687e32f4cd3cc0520b48dd2afea13f0`, with existing uncommitted developer changes.

## Results

| Scenario | Result and evidence |
| --- | --- |
| Today completion and Undo | Passed. Each POST uses the appropriate version; completion disables its control, hides the row, and shows Undo; Undo disables while pending and restores the row. Independent GETs and reload confirm state. |
| Today completion failure/retry | Passed. Aborted request leaves persisted state unchanged, shows an error, and re-enables the unchecked checkbox. Retry completes; Undo restores the task. |
| Task-details completion and Undo | Passed. Details completion disables both panel and row completion controls, closes the selected details after success, and removes the row. Undo restores the task and survives reload. |
| Task-details completion failure/retry | Passed. Error is visible; control re-enables and persisted state is unchanged. Retry and subsequent Undo succeed. |
| Undo network failure/retry | Passed. Notification remains, shows an error, and re-enables Undo. Retry sends the captured completion version and succeeds. |
| Stale Undo after a real detail edit | Passed. A temporary title edit advances version. Notification Undo still sends its captured older version, receives 409, shows an error, and leaves the edited completed task unchanged. |
| API validation, scope, state and version checks | Passed. Missing/null/negative versions return 400 for both actions. Missing task and mismatched household return 404. Open-task Undo, stale completion, repeated completion, and repeated Undo return 409 without unintended changes. |
| Concurrent completion requests | Passed. Two simultaneously dispatched requests with the same version yield one 200 and one 409; version advances once. This does not deterministically force both transactions past the explicit version guard. |
| Completion followed by failed list refresh | Passed. Completion succeeds and its notification remains truthful; list shows a load error. "Try again" recovers via GET, without repeating completion. Undo remains usable afterward. |
| Undo after household switch | Passed. Switching to Household 2 before Undo does not retarget the action. Undo posts to Household 1 using the original completion version. Switching back shows the restored task. |
| Completion using a stale displayed version | Passed. After an external detail edit, the stale UI receives 409, shows a completion error, and preserves the edited state without showing success. |
| Undo followed by failed list refresh | Passed. Undo persists successfully and dismisses its notification. The list error recovers through "Try again" without repeating Undo. |
| Mobile Today completion and Undo | Passed at 390x844, including pending controls and persistence after reload. Screenshot inspected. |

Completion responses have `status: completed`, populated `completedAt`, incremented version, and `canComplete: false`. Undo responses have `status: open`, null `completedAt`, and another version increment. The expected fields and independent GET results agree, allowing timestamp rounding below one microsecond.

## Harness corrections and evidence limits

Initial exact JSON comparisons detected nanosecond strings in POST responses versus microsecond-rounded persisted GET timestamps. Comparisons were narrowed to allow at most one microsecond of timestamp difference while checking every other field exactly. Two error-message selectors also matched nested alert elements; exact error-text selectors resolved that harness issue. Affected scenarios were rerun and passed. These were harness corrections, not application fixes.

No blocked, archived, or cancelled fixtures were present, so their eligibility paths were not exercised live. The concurrency check establishes a single winning request but does not prove the optimistic-lock exception handler specifically handled an overlapping transaction. Persistence was verified through independent API reads and browser reloads, not direct SQL or an API restart. No full accessibility, dark-theme, or mobile task-details audit was performed.

## State restored and remaining repository checks

The tested task was restored to its original title, details, assignment, project, dates, instructions, and open state with null completedAt. Its version advanced from **2 to 54** across tests and cleanup; version history was not rewritten. Refresh existing browser tabs before continuing to avoid using a stale displayed version. All isolated browsers were closed.

Fresh frontend lint and build still fail solely on the pre-existing unused `taskId` parameter in `undoUpdateTask`, `apps/web/src/features/tasks/api/task-api.ts:41`. `git diff --check HEAD` still reports the pre-existing extra EOF blank line in `apps/web/vite.config.ts:22`. No commit or push was performed.

Local harness, raw results, consolidated verified results, and screenshots are under:

`C:/Users/alant/.codex/visualizations/2026/10/21/01a1605e-cd07-7b71-a61b-b04ee8c75d35/`

- `verified-results.json`: consolidated final scenario outcomes, original and restored task snapshots.
- `live-test-results.json`, `supplemental-test-results.json`: run evidence and browser network records; the former retains the two subsequently resolved selector failures.
- `initial-test-results.json`: initial strict timestamp-comparison results.
- `details-pending.png`, `mobile-restored.png`, `refresh-failure.png`: captured UI evidence.
- `live-check.cjs`: standalone diagnostic harness outside the application repository; replay advances development task versions and performs reversible mutations.
