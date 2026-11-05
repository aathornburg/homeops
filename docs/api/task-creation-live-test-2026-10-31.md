# Task creation acceptance — October 31, 2026

Passed 13 live API scenarios against the developer-started application: trimmed minimal creation, explicit null optional fields, complete creation with household member/project/dates/instructions, unknown household (404), blank/missing title (400), unknown/cross-household member and project (400), and scalar/wrong-type/invalid-content instructions (400).

Each successful response was retrieved by generated ID. Checked title trimming, initial version 0, open/unblocked state, empty completion/archive/cancellation timestamps, completion capability, optional fields, and full field values. GET agreed with POST for non-instructions fields and the document text; object key ordering differs after JSONB persistence. No full recursive instructions comparison was performed.

All rejected requests left the isolated household task count at three. All temporary task/member/project/household records were deleted. The three original development tasks were unchanged, including versions. Machine-readable scenario results and generated IDs are in task-creation-live-test-2026-10-31.json. An initial run stopped at an overly strict serialized-JSON comparison; its three records were also cleaned up before the successful rerun.

Limitations: no failure after persistence was injected, so transaction rollback is not proven. No concurrency, frontend creation, or deep rich-text schema acceptance was tested. No application/test source changes or commit.
