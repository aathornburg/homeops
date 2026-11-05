# Stale Save browser acceptance - October 29, 2026

The two-tab title-edit conflict scenario passed in two hidden embedded browser tabs at http://localhost:5173/today. No application or test source was changed.

1. Captured the task API baseline. Development task 3bd97b94-3ea5-4cc8-8bc9-5f60857d9bcf started at version 14; the original HVAC task was version 56.
2. Tab A opened the development task for editing and retained a temporary unsaved title.
3. Tab B opened the same task and successfully saved a different temporary title, returning to viewing mode.
4. Tab A submitted its older edit. The form displayed: This task changed while you were editing. Your changes haven't been saved. The exact Tab A draft remained in the editable title field; the generic retry message was absent.
5. A fresh API read confirmed Tab B's newer title remained saved at version 15. The stale Save did not advance the version or overwrite the newer title. The browser request's raw HTTP status was not separately captured; the conflict-specific UI branch and unchanged persisted version establish the observed conflict handling.
6. Tab B notification Undo restored the development task. Tab A Cancel and confirmed Discard removed the temporary draft and returned to viewing.
7. Final API comparison confirmed every response field except version matches the baseline for both tasks. Development task version advanced 14 to 16 through Save and Undo; original task remained version 56. Tab A warning/error log query returned no entries.

Evidence directory: C:/Users/alant/.codex/visualizations/2026/10/29/01a18985-1792-7100-b631-ab6af5b16f7d/

- save-conflict-before.json
- save-conflict-rejected.json
- save-conflict-after.json
- save-conflict.png (retained draft and conflict message)

Coverage is limited to this two-tab title conflict and cleanup. Transient-failure fallback, other editable fields, repeated stale retries, and future conflict recovery controls were not exercised. Recovery behavior remains a separate product decision.
