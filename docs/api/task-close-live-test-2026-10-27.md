# Task-details Close acceptance - October 27, 2026

## Result

Eighteen focused UI assertions passed in the hidden embedded browser at a 1440x1000 desktop viewport. Two requested cases remain unverified. No application, configuration or repository test code was changed, and no task writes were performed.

## Passed UI checks

1. Viewing a task and clicking X closes details immediately.
2. Entering Edit without changes and clicking X closes without confirmation.
3. A title-only change triggers confirmation on X.
4. Modal Cancel preserves the title draft and editor.
5. Escape preserves the title draft and editor.
6. The modal close button preserves the title draft and editor.
7. Clicking the overlay preserves the title draft and editor.
8. Discard closes the modal and task details.
9. Reopening shows the original saved title.
10. Entering Edit after discard and closing unchanged does not prompt; shared dirty state was cleared.
11. An instructions-only text edit triggers confirmation.
12. Cancel preserves the instructions draft.
13. Undoing the instructions change allows X to close without confirmation.
14. Changing title and instructions, then undoing only instructions, still prompts.
15. Restoring the title too allows X to close without confirmation.
16. A formatting-only change (bold applied to the instructions) prompts.
17. Undoing that formatting change allows X to close without confirmation.
18. Focusing the rich-text editor and moving its cursor stays clean.

## Not verified

- Close during a deliberately held Save request: the embedded browser interface used here has no supported request-delay control. Source inspection shows X disabled by isSubmitting and requestLeave rejecting saving state, but that is not a live pending-state result.
- Completing task B while editing task A: the running household contains only one open task. No extra database fixture or intercepted API response was introduced. Source review of the new outer task-ID applicability check is not a substitute for exercising this case live.

## Environment and state

- Local frontend: http://localhost:5173/today; API: http://localhost:8080.
- Task: 40000000-0000-0000-0000-000000000001, Replace HVAC air filter this weekend.
- Initial and final API reads show version 56, open state, original title, assignment, project, dates, instructions and null lifecycle timestamps. No Save or completion was submitted.
- No warning/error console entries were returned for the embedded test tab.
- Native Playwright reconnaissance reached the real task view. One preliminary script timed out on an incorrect Edit selector (actual accessible name: Edit task); its finally block closed the browser. This was a harness error, not an application failure.
- User reported unwanted Alt-Tab windows during standalone launches. Automatic approval review rejected the next standalone launch because it would repeat the unwanted side effect. Standalone launches were stopped; remaining checks used the hidden embedded tab. User identified extra titles as Thornstack - Packed comp... and Thornstack - Component..., which were not identifiable in the native window inventory. Their owner was not established; no unrelated windows were closed.

Evidence: C:/Users/alant/.codex/visualizations/2026/10/27/01a17f37-c10c-7982-a602-b36fd0b69c2e/close-test-results.json and close-confirmation.png.

## Review clarification

closeTask checks applicability before requestLeave; the generic guard remains task-agnostic. The prior P2 claim requiring a second task-ID check inside a functional updater was withdrawn: no current flow was established that changes selection while preserving the blocking modal's pending close action. The developer chose the simpler implementation. Do not reintroduce that hypothetical scenario as an established defect.
