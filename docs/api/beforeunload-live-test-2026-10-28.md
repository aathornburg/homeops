# Browser unload protection validation - October 28, 2026

## Source validation

UnsavedChangesProvider attaches handleBeforeUnload while editingState.hasUnsavedChanges is true and returns cleanup that removes that exact handler. The handler invokes preventDefault(). Cleanup now correctly handles dependency changes and provider unmounting. No blocking source issue was found in this change.

The Effect currently depends on the whole editingState object. This can cause extra cleanup/setup when the object changes without a dirty-state change, but the paired cleanup makes this valid. Depending only on the dirty boolean is optional refinement, not a required correction. The handler has no legacy returnValue fallback; no older-browser compatibility claim is made.

Fresh npm.cmd run lint and npm.cmd run build passed. Existing production bundle-size warning remains.

## Browser results

Tested the second development task, Check smoke alarm batteries (switching test), at http://localhost:5173/today in a hidden embedded browser.

Six clean/cleanup scenarios passed:

1. Reload while viewing an unchanged task completes and resets task selection; no dialog exposed.
2. Reload from an unchanged editor completes; no dialog exposed.
3. After changing a title and restoring the exact original title, reload completes.
4. After changing instructions and using editor Undo to restore them, reload completes.
5. Three consecutive title dirty/clean cycles in one mounted editor, each observed separately, leave reload working afterward.
6. Dirty form Cancel followed by application-modal Discard returns to viewing; subsequent reload completes. This exercises cleanup after the task editor unmounts and reports clean state.

Two dirty-reload scenarios produced protective behavior, with a browser-tool limitation:

- With an unsaved title, reload attempts did not replace the document; the exact draft and editor remained present.
- With instructions-only changes, reload likewise retained the draft and editor.
- In both cases, reload returned after approximately ten seconds and getJsDialog() returned no dialog. A query during an in-flight title reload also exposed no dialog. Screenshot/accessibility inspection showed the original editor and draft, not a rendered native confirmation.
- This supports that dirty-state unload protection is active in the embedded browser, but does not establish the visible warning text or explicit Stay/Leave button behavior. Do not report those interactions as passed.

## Remaining acceptance

Developer follow-up: the user tested in their normal browser and confirmed the warning works. This is user-reported confirmation of the native warning; individual Stay/Leave and tab-close cases were not separately described.

Verify in a normal browser that a dirty refresh and dirty tab-close display its native warning, Stay retains the draft, and Leave proceeds. No separate desktop browser was launched because earlier testing established the user's preference against extra windows. Clean versus dirty reload behavior was tested through the embedded browser's reload API; native browser toolbar/keyboard refresh and tab-close controls were not exercised.

Provider unmount cleanup is source-reviewed; the runtime unmount scenario above unmounted the task form while retaining the provider. Pending Save, Save success/failure, mobile browsers and legacy-browser behavior were not covered in this run.

## Diagnostics and state

- No console errors captured. One ProseMirror warning reported that its CSS white-space property should be set, preferably to pre-wrap. No CSS fix was applied; this warning is separate from the unload listener.
- No Save/completion submitted, no persisted task data intentionally changed, and no API before/after comparison was performed.
- Screenshot: C:/Users/alant/.codex/visualizations/2026/10/28/01a18434-3253-7302-8bfa-e388bab9a48a/unload-clean-reload.png. It records the final clean reload result, not a native warning dialog.
- No application, test or configuration edits by the assistant; no staging, commit or push.
