# Optional assignment browser acceptance - October 30, 2026

Testing uses a hidden embedded browser at http://localhost:5173/today and the existing development task, Check smoke alarm batteries (switching test). No application or test source was changed.

## Initial attempt

- Baseline: development task 3bd97b94-3ea5-4cc8-8bc9-5f60857d9bcf assigned to Alex at version 16; original HVAC task assigned to Alex at version 56.
- Opened development task, selected Unassigned and saved. The editor retained the draft and showed Couldn't save your changes. Try again.
- An equivalent current-version local API update with assigneeId null returned HTTP 400. Full response details were not available from that request; do not attribute the rejection to a specific validation annotation without more evidence.
- Java process serving port 8080 started October 29 at 18:50:18. Updated UpdateTaskRequest and TaskService classes were compiled at 19:12:05. This supports stale loaded backend code as the likely cause. A restart was requested before continuing acceptance.
- Fresh API comparison after the rejected requests confirmed both tasks were completely unchanged, including versions. Browser warning/error log query returned no entries.

Evidence directory: C:/Users/alant/.codex/visualizations/2026/10/30/01a18ea0-fdab-7063-8932-7fcaad5aba80/

- assignment-before.json
- assignment-rejected.json
- assignment-save-rejected.png

## Retest after backend restart - passed

The developer restarted HomeopsApiApplication. Retrying the retained draft succeeded without a source change, supporting the stale-backend diagnosis.

1. Retried Unassigned Save: saving feedback appeared, controls disabled during the observed pending state, then the editor returned to viewing with Unassigned details. The development task's Today circle disappeared while the original task's Alex circle remained.
2. Reloaded the page and reopened development-task details: Unassigned and the missing Today circle persisted.
3. Opened the editor: Unassigned was the selected initial option. One browser locator click did not open the editor; after inspecting unchanged state, clicking the current accessibility control opened it. No application error was captured.
4. Assigned Alex and saved: details and Today circle updated to Alex.
5. Clicked that Save notification's Undo: details returned to Unassigned and the Today circle disappeared. Fresh API read confirmed assignee null at version 19.
6. Assigned Alex and saved again, then dismissed that notification to isolate the next Undo.
7. Unassigned and saved: details and Today row again reflected no assignee.
8. Clicked the new notification's Undo: Alex and the Today circle returned.
9. Final fresh API comparison: both tasks match all baseline response fields except the expected development-task version advance from 16 to 22. The original HVAC task remained entirely unchanged at version 56.
10. Final browser warning/error log query returned no entries. Closed the temporary browser tab. Existing servers were left running.

Additional evidence in the directory above:

- assignment-unassigned-after-reload.png
- assignment-undo-to-null.json
- assignment-after.json
- assignment-restored.png

Coverage: successful optional-assignment edit, reload persistence, initial editor selection, Today/details presentation, and edit Undo in both directions. The initial rejection also demonstrated draft retention and recovery after restarting the API. No injected network failures, stale-version conflicts, completion/Undo-completion on unassigned tasks, or mobile/light-theme/accessibility audit was performed. Lint/build had passed earlier in this chat before browser acceptance; no source changed during these tests.
