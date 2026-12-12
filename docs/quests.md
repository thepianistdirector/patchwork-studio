# Which quest should I take?

Snapshot of [Patchwork Studio](https://tanduna.com/projects/patchwork-studio) on 11 December 2026. Numbers below abbreviate PS-Q IDs. Follow the issue for the full brief and the task for current revision, claims and review rules. Every row has an executable contract in [the catalog](../tanduna/quests.json). Run the listed commands only once their packages exist. A filter matching zero tests is a failure.

## Proposed dependency repairs

Q11 needs Q13, Q27 and Q33. Q12 needs Q27. Their public links still point to cancelled Q05 and Q06, making them look available. These replacements follow issues #13 and #14. Q74 needs Q25 for list grouping, Q78 needs Q70 for role-filtered search and Q91 needs Q77 for its triage board. Q95 needs Q25 for evaluateView. Q71 needs Q33 for the Postgres checks and Q68 for the history contract. Q43 needs Q65 for queue placement. Q56 needs Q70 for role-aware provisioning. Keep every other published prerequisite. These proposals do not change live claims or permissions.

**Stop at the scope boundary.** Q65 needs a project flag and promotion event. Q92 needs an atomic loan rule. If prerequisites lack these contracts, document the missing interface before implementing. Never bypass the server in a template. Q12 covers archives, Q67 covers CSV. Q38 owns signing, Q40 owns attempts and Q80 owns retries.

## Decisions needed before implementation

These are proposed contract clarifications. Keep the published checks and file boundaries in force. Stop where an upstream contract or approval is missing.

**Q68 and Q71 · Preserve events, erase personal values.** Record actor references, times and non-personal changes in append-only events. Put identifiable before/after values and their links in separately erasable storage. An admin erasure must remove the subject’s personal values and associations across earlier edits and exports. Append a non-identifying erasure event. No route may edit or delete historical events. Test an address change followed by erasure. Check both addresses, unchanged events, the erasure entry and an unrelated volunteer. Retention must follow the same rule. If any permanent event already contains identifying text, stop for a migration decision.

**Q71 · Retention remains blocked.** The project schema disallows unknown properties. Q71 excludes the schema package. A separate approved schema change and prerequisite are needed for the retention setting. Do not expand Q71’s paths or bypass validation.

**Q43, Q65 and Q93 · A queue is separate from a seat.** Keep a full shift disabled for booking. Only an open shift with waitlisting enabled may show a separate join action. Q43 must use Q65’s confirmSignup in one transaction with signup creation. A queue request must yield waitlisted, never a seat. Block the action until the project flag, atomic storage operation and public route are agreed. Fail placement after creation and verify rollback. In preview and export, fill one seat, queue two volunteers, cancel the holder and verify just the oldest advances. Check the reminder intent. Repeat with a closed shift and with the waitlist disabled. Neither can accept a queue request.

**Q66 · Import a sheet as one change.** Q27 exposes individual creates. Keep application blocked until a separately approved adapter contract provides an atomic batch. Fail the second write of a valid batch and compare records and history after reopening. A successful preview cannot prove rollback.

**Q47, Q70 and Q56 · Start an exported app.** Q70 provides role-aware account creation in the runtime. Q56 wraps it in the exported create-coordinator command. On a clean copy, verify Q47 refuses to listen with empty coordinator configuration. Provision a fictional admin locally with that command. Then check the signup page and health endpoint on SQLite and the configured Postgres test instance.

**Q79 · Count reminders at the receiver.** Save a stable occurrence ID before sending. Stop before dispatch and after acceptance but before local acknowledgement. Restart each time. Check that repeated attempts reuse the ID and the receiver records one effect. This requires durable receiver deduplication. Leave the published guarantee blocked until that interpretation is approved.

**Q94 · Filter a pantry list.** The equality and containment operators cannot express a stock threshold or a rolling expiry window. Block these lists until the shared evaluator supports both. With a fixed local date, verify stock below five and expiries from today through day seven in both preview and export. Keep filtering logic out of the template.

**Q30, Q36, Q68 and Q71 · Erase replay data.** Edit the address on a keyed signup and erase it. A retry must neither recreate the signup nor reveal either address. Keep duplicate detection after removing cached personal values. A different payload still fails with DUPLICATE_REQUEST. The replay contract needs approval. Q68 excludes the Postgres adapter, so Q71 also needs an approved Postgres history implementation and equivalent edit and erasure checks on both adapters.

**Q66 and Q67 · Preserve protected values.** A public submission cannot set confirmed status. Keep lossless re-import blocked until a coordinator import contract protects those fields. Test a confirmed signup with its shift, quoted text and the literal value `=1+1`. Compare after re-import and verify that the public form refuses the protected fields.

**Q47, Q59 and Q63 · Supply a shift before signup.** The volunteer fixture describes tables and forms. The test harness must create a fictional five-seat shift through the storage adapter in the temporary preview database. Start the exported exercise with an empty store and a fictional coordinator. Create the equivalent shift independently in each test database, then choose it on the form. Never ship preview records. Keep the scenario blocked if setup requires an unapproved runtime change.

**Q100 · Check registration first.** A field definition needs a build-time registration contract shared by the builder, core, runtime and export. Q100 cannot change those consumers. Block end-to-end acceptance until the integration exists and the parity suite can exercise the registered field.

## Evidence across milestones

W6 connects PS-Q92 (desk), PS-Q61 (export), PS-Q59 (parity) and PS-Q90 (first use). Q2 connects PS-Q11 (upgrade) and PS-Q12 (restore). For Q4, replay the upgraded desk with 100,000 records and 100 concurrent users on SQLite and Postgres. Check for lost rows or double loans. PS-Q95 covers 10,000 records only. The larger test has no assigned quest. These are evidence links only. All published prerequisites and scopes stay unchanged.

## History

Q01 merged in [#16](https://github.com/thepianistdirector/patchwork-studio/pull/16). Q02–10 were replaced. The other 32 closed issues were folded into larger briefs. Their original IDs remain in the catalog with a successor. The old draft map is preserved at [fd0b5aba](https://github.com/thepianistdirector/patchwork-studio/blob/fd0b5aba9ad0f6974d710fab56af99243e842c85/tanduna/quarter-plan.json). Do not republish those drafts.

## W1 · Repair the signup sheet

Break a field link, follow its diagnostic, fix the file and reject a forged status before saving.

| Task | Issue | Needs | First check | Outside this change |
| --- | --- | --- | --- | --- |
| [Q13](https://tanduna.com/projects/patchwork-studio/quests/tsk_ba95a0689d22941fcc48f5593d5c9e4f) | [#21](https://github.com/thepianistdirector/patchwork-studio/issues/21) | None | Break the signup form’s first field ID and assert its exact pointer, then repair it. | No CLI, network delivery or DNS lookups. |
| [Q17](https://tanduna.com/projects/patchwork-studio/quests/tsk_7cea959883630e556456bd631cd6c598) | [#25](https://github.com/thepianistdirector/patchwork-studio/issues/25) | Q13 | Spawn the checker on a missing file and assert exit 2 before the happy path. | Leave live database migrations to Q11. |
| [Q20](https://tanduna.com/projects/patchwork-studio/quests/tsk_cc0f45907f0c86fe5cd07cd8ecec1318) | [#28](https://github.com/thepianistdirector/patchwork-studio/issues/28) | Q13 | Submit an invented shift and a forged status to the volunteer form. Require both errors. | No storage or HTTP handlers. |
| [Q98](https://tanduna.com/projects/patchwork-studio/quests/tsk_498ed95a3e3a1f88d80b50167dcb6a9b) | [#74](https://github.com/thepianistdirector/patchwork-studio/issues/74) | Q13 | Run the dev command with zero dev scripts, then with two stub scripts. | No package scaffolds or hosting changes. |

## W2 · Protect the last seat

Race two confirmations in SQLite, refresh the grouped list and find one winner and one history entry.

| Task | Issue | Needs | First check | Outside this change |
| --- | --- | --- | --- | --- |
| [Q25](https://tanduna.com/projects/patchwork-studio/quests/tsk_5efa62131abf2d0f80c5aec8cbf8a5fa) | [#33](https://github.com/thepianistdirector/patchwork-studio/issues/33) | Q20, Q13 | Freeze two pending rows in reverse name order, filter and group them, then compare input bytes. | No persistence or UI. |
| [Q27](https://tanduna.com/projects/patchwork-studio/quests/tsk_c08530d21d2131625459d5bfbe513bff) | [#35](https://github.com/thepianistdirector/patchwork-studio/issues/35) | Q20 | Run a stale-version update against the in-memory contract and SQLite. Keep the earlier value. | Leave atomic seat races to Q30. |
| [Q30](https://tanduna.com/projects/patchwork-studio/quests/tsk_b630797e8570385159de94466dd23a7c) | [#38](https://github.com/thepianistdirector/patchwork-studio/issues/38) | Q27 | Race two independent SQLite connections for the final seat and inspect history after retry. | No Postgres or waitlists. |
| [Q73](https://tanduna.com/projects/patchwork-studio/quests/tsk_06d0b6bdb1f9a0033e53d7df82b7945f) | [#75](https://github.com/thepianistdirector/patchwork-studio/issues/75) | Q20 | Round-trip a Madrid clock change under two host time zones. | No calendar UI or reminder scheduling. |
| [Q74](https://tanduna.com/projects/patchwork-studio/quests/tsk_ed8d6585a9168e1efa05803aa8863859) | [#76](https://github.com/thepianistdirector/patchwork-studio/issues/76) | Q20, Q17, Q25 | Rename a choice and filter by its original ID after an upgrade. | No storage schema migration or board rendering. |
| [Q96](https://tanduna.com/projects/patchwork-studio/quests/tsk_c17dda60b06647e3226841144d38d7fb) | [#77](https://github.com/thepianistdirector/patchwork-studio/issues/77) | Q13, Q20 | Pin a seed and shrink one invalid project and one rejected form to minimal fixtures. | No live targets or external calls. |
| [Q99](https://tanduna.com/projects/patchwork-studio/quests/tsk_39984a5156e697b3edadf088ad0235bd) | [#78](https://github.com/thepianistdirector/patchwork-studio/issues/78) | Q13 | Run the license check on an incompatible synthetic package before generating the inventory. | No publishing, registry changes or new license policy. |

## W3 · Move the desk to Postgres

Replay the race on Postgres, compare committed rows and promote the oldest waiting volunteer after cancellation.

| Task | Issue | Needs | First check | Outside this change |
| --- | --- | --- | --- | --- |
| [Q33](https://tanduna.com/projects/patchwork-studio/quests/tsk_c4576fb0b475d3e2c7ec1fc7d8d810e2) | [#41](https://github.com/thepianistdirector/patchwork-studio/issues/41) | Q27, Q30 | Create two disposable schemas and verify a row in one stays invisible in the other. | Leave parity and race proof to Q36. |
| [Q36](https://tanduna.com/projects/patchwork-studio/quests/tsk_1f6d80d2e8eeaa49b926c4a89fb89249) | [#44](https://github.com/thepianistdirector/patchwork-studio/issues/44) | Q33, Q30 | Replay the last-seat race with two database sessions and compare committed rows to SQLite. | No change to the SQLite contract. |
| [Q38](https://tanduna.com/projects/patchwork-studio/quests/tsk_c692e10a564048f9d6293ce016410b97) | [#46](https://github.com/thepianistdirector/patchwork-studio/issues/46) | Q13, Q20 | Change one byte in a signed fixture and require verification to fail. | No live receivers or retries. |
| [Q65](https://tanduna.com/projects/patchwork-studio/quests/tsk_f467e5a7cfdc33c4e2df256f7f95de07) | [#79](https://github.com/thepianistdirector/patchwork-studio/issues/79) | Q30, Q36 | Queue two signups for one seat, cancel its holder and assert just the oldest advances. | No runtime delivery. Resolve any missing schema support before changing files. |
| [Q66](https://tanduna.com/projects/patchwork-studio/quests/tsk_aec1bb34e13e2f5136fe052122bb315c) | [#80](https://github.com/thepianistdirector/patchwork-studio/issues/80) | Q20, Q27 | Import a sheet with a bad third row and prove the preview writes nothing. | No CSV download, live imports or adapter changes. Block writes until storage supports atomic batches. |
| [Q95](https://tanduna.com/projects/patchwork-studio/quests/tsk_ebde07b8a54816bcac7fc629966865b5) | [#81](https://github.com/thepianistdirector/patchwork-studio/issues/81) | Q30, Q36, Q25 | Seed identical synthetic rows for both databases and record the sampling environment. | No public performance claims or real data. |
| [Q97](https://tanduna.com/projects/patchwork-studio/quests/tsk_10bacc011d6537ffe45ea3f5ccfef50a) | [#82](https://github.com/thepianistdirector/patchwork-studio/issues/82) | Q20, Q30 | Mutate the full-seat comparison and require the contract suite to catch the change. | No unrelated coverage threshold changes. |

## W4 · Accept a signup from a browser

Correct a bad email, save once and inspect a signed delivery attempt after commit. A timeout must leave the row intact.

| Task | Issue | Needs | First check | Outside this change |
| --- | --- | --- | --- | --- |
| [Q40](https://tanduna.com/projects/patchwork-studio/quests/tsk_b6a415b4f10c98f22d901ec0b50902ee) | [#48](https://github.com/thepianistdirector/patchwork-studio/issues/48) | Q38 | Simulate a commit failure and assert zero delivery attempts. Repeat after commit with a timeout. | No persistent retry scheduler. |
| [Q43](https://tanduna.com/projects/patchwork-studio/quests/tsk_f538f12db73632a69e7f56cecb8a7641) | [#51](https://github.com/thepianistdirector/patchwork-studio/issues/51) | Q27, Q13, Q40, Q20, Q30, Q65 | Submit an empty required field over loopback. Verify an inline message and zero inserts. | No coordinator sessions or external exposure. |
| [Q45](https://tanduna.com/projects/patchwork-studio/quests/tsk_cb6900d19ef25f01cb1ea699532b0cb7) | [#53](https://github.com/thepianistdirector/patchwork-studio/issues/53) | Q43 | Replay a mutation after session expiry and verify that storage is unchanged. | No multi-user roles or hosted identity. |
| [Q69](https://tanduna.com/projects/patchwork-studio/quests/tsk_7c209b96e60dddabb7bb6513f4da509c) | [#83](https://github.com/thepianistdirector/patchwork-studio/issues/83) | Q43, Q65 | Reuse an expired cancellation link and check both the signup and queue are untouched. | No real email delivery. |
| [Q72](https://tanduna.com/projects/patchwork-studio/quests/tsk_2b482c01ec533a44c9639fdf5908cfb1) | [#84](https://github.com/thepianistdirector/patchwork-studio/issues/84) | Q43 | Burst requests from one test address while a second test address signs up normally. | No external CAPTCHA or tracking service. |
| [Q81](https://tanduna.com/projects/patchwork-studio/quests/tsk_8aee28a9fd68084987022f2714b2f2a8) | [#85](https://github.com/thepianistdirector/patchwork-studio/issues/85) | Q38 | Replay one signed local fixture against a recipe and reject its altered twin. | No live account setup. |
| [Q82](https://tanduna.com/projects/patchwork-studio/quests/tsk_8e7248e5d95acdb834efa8a3874fae78) | [#86](https://github.com/thepianistdirector/patchwork-studio/issues/86) | Q43 | Remove one translated message in a fixture and make the catalog test fail. | No builder translation or claims of human review. |

## W5 · Hand the list to a coordinator

Reorder fields visually, sign in, confirm the last seat and reload. A viewer must still be unable to confirm.

| Task | Issue | Needs | First check | Outside this change |
| --- | --- | --- | --- | --- |
| [Q47](https://tanduna.com/projects/patchwork-studio/quests/tsk_c28e8597236d2a639aed7a0d29b6e4fe) | [#55](https://github.com/thepianistdirector/patchwork-studio/issues/55) | Q45, Q25, Q40, Q30 | Confirm the final seat from the coordinator page, refresh and compare the list and history. | No builder controls or user management. |
| [Q50](https://tanduna.com/projects/patchwork-studio/quests/tsk_e96a7b7179f989847351fb8fe8cd0b33) | [#58](https://github.com/thepianistdirector/patchwork-studio/issues/58) | Q17, Q13, Q73, Q74 | Rename one field by keyboard and reopen the saved file to verify its ID is unchanged. | No form editor or export service. |
| [Q52](https://tanduna.com/projects/patchwork-studio/quests/tsk_3a90f5b3d033c884d37ef00cc7a4c0e7) | [#60](https://github.com/thepianistdirector/patchwork-studio/issues/60) | Q50, Q25, Q13 | Reorder two fields visually and compare saved IDs with preview order. | No helper server or deployment. |
| [Q67](https://tanduna.com/projects/patchwork-studio/quests/tsk_9d75ace36087e69120460e9fa9a59789) | [#87](https://github.com/thepianistdirector/patchwork-studio/issues/87) | Q27, Q47, Q66 | Export a confirmed signup with a quoted newline and literal formula-like text. Verify status and field values after authorized re-import. | No encrypted backup or anonymous downloads. |
| [Q68](https://tanduna.com/projects/patchwork-studio/quests/tsk_b9874f5b9af10d7ca52cef7ca3c63494) | [#88](https://github.com/thepianistdirector/patchwork-studio/issues/88) | Q47 | Edit a fictional email. Verify that the event is immutable and personal values can be detached without editing it. | No history mutation or erasure tooling. |
| [Q70](https://tanduna.com/projects/patchwork-studio/quests/tsk_82b6c3a8711c138f67a1b882f648c63f) | [#89](https://github.com/thepianistdirector/patchwork-studio/issues/89) | Q45, Q47 | Send a direct confirmation as a viewer and assert denial before any write. | No external account provider. |
| [Q71](https://tanduna.com/projects/patchwork-studio/quests/tsk_a1f5594ce872272c2246267e64d519c6) | [#90](https://github.com/thepianistdirector/patchwork-studio/issues/90) | Q27, Q47, Q70, Q33, Q68 | Create a signup with a request key, edit its email, erase the contact and replay the original request on both adapters. | No live erasure or event deletion. Block retention until a separately approved project-schema change supports the setting. |
| [Q75](https://tanduna.com/projects/patchwork-studio/quests/tsk_a3737bde91cb99893a1d129b25968dc2) | [#91](https://github.com/thepianistdirector/patchwork-studio/issues/91) | Q50, Q25, Q47, Q36 | Link two records, then attempt to remove the referenced parent and inspect both views. | No lending policy or custom code. |
| [Q76](https://tanduna.com/projects/patchwork-studio/quests/tsk_677f11fbed5bfc8d8010d0724df7baab) | [#92](https://github.com/thepianistdirector/patchwork-studio/issues/92) | Q47, Q73, Q50 | Move between two dates by keyboard and compare each seat count to core. | No reminder dispatch or board controls. |
| [Q78](https://tanduna.com/projects/patchwork-studio/quests/tsk_6877c8f254f35b7065a8924dfc5fbeb0) | [#93](https://github.com/thepianistdirector/patchwork-studio/issues/93) | Q25, Q47, Q95, Q36, Q70 | Search for a name with and without its accent as two roles and compare visible rows. | No anonymous search or public speed claims. |
| [Q79](https://tanduna.com/projects/patchwork-studio/quests/tsk_fbe13e763fe495a792951b973d82804e) | [#94](https://github.com/thepianistdirector/patchwork-studio/issues/94) | Q40, Q73, Q47 | Advance a fake clock across a restart and inspect the durable send key and receiver log. | No external scheduler. Block completion pending agreement on receiver deduplication. Never promise one transport attempt across crashes. |
| [Q85](https://tanduna.com/projects/patchwork-studio/quests/tsk_b6e22fc13886dcf5d2193cb04bd8b067) | [#95](https://github.com/thepianistdirector/patchwork-studio/issues/95) | Q43, Q47 | Run signup at 360 px and check error focus, target size and horizontal overflow. | No native packaging. |

## W6 · Leave Studio behind

Run a clean export without the builder, change a label and compare both databases with preview. Try lending the same item twice once the template is ready.

| Task | Issue | Needs | First check | Outside this change |
| --- | --- | --- | --- | --- |
| [Q56](https://tanduna.com/projects/patchwork-studio/quests/tsk_35537fd3f9c2d78400aca2752270eacb) | [#64](https://github.com/thepianistdirector/patchwork-studio/issues/64) | Q47, Q36, Q70 | Export twice and compare manifests. Confirm production refuses an empty coordinator file before provisioning a fictional admin. | No deployment or container image. |
| [Q59](https://tanduna.com/projects/patchwork-studio/quests/tsk_3c3b2b9ffa3d1e3e339dffe1b1b5ae9a) | [#67](https://github.com/thepianistdirector/patchwork-studio/issues/67) | Q56 | Start preview and export empty. Create the same fictional shift independently in each test store before the first signup. | No real outbound delivery or performance targets. |
| [Q61](https://tanduna.com/projects/patchwork-studio/quests/tsk_ad7bf8dfc3ad8e1228098a546e852c14) | [#69](https://github.com/thepianistdirector/patchwork-studio/issues/69) | Q50, Q47, Q56 | Attempt preview from an untrusted origin and check that no process starts. | No internet-facing helper or automatic hosting. |
| [Q63](https://tanduna.com/projects/patchwork-studio/quests/tsk_36dcef9e6de8975ee2c4f303c818eb35) | [#71](https://github.com/thepianistdirector/patchwork-studio/issues/71) | Q61, Q52 | Seed one fictional shift in the temporary preview store and complete signup and confirmation by keyboard. | No release announcement or fabricated manual checks. |
| [Q64](https://tanduna.com/projects/patchwork-studio/quests/tsk_d5242f5af58b674ed2d29cc16acdb8ad) | [#72](https://github.com/thepianistdirector/patchwork-studio/issues/72) | Q63, Q59 | Pick one release promise and break its test link to make the docs build fail. | No release or public deployment. |
| [Q77](https://tanduna.com/projects/patchwork-studio/quests/tsk_d4763b645f5a8c5819da1de30b40f197) | [#97](https://github.com/thepianistdirector/patchwork-studio/issues/97) | Q47, Q50 | Move a pending card into a full shift by keyboard and assert refusal without changing status. | No bypass of the action contract. |
| [Q80](https://tanduna.com/projects/patchwork-studio/quests/tsk_2f68bd11c4af63a32d45e01b3ae7aa6d) | [#98](https://github.com/thepianistdirector/patchwork-studio/issues/98) | Q40, Q47 | Fail a local delivery twice and inspect attempt spacing, message identity and the resend result. | No new signing protocol or live endpoints. |
| [Q83](https://tanduna.com/projects/patchwork-studio/quests/tsk_db44ada8af5dfd43f2736710f3675ed6) | [#99](https://github.com/thepianistdirector/patchwork-studio/issues/99) | Q82, Q52 | Switch locale with a dirty form and verify both the unsaved value and translated error. | No rewrite of the runtime catalogs. |
| [Q84](https://tanduna.com/projects/patchwork-studio/quests/tsk_c1f9f476400e4ca28dbe673ba7aaccbf) | [#100](https://github.com/thepianistdirector/patchwork-studio/issues/100) | Q52, Q63 | Reorder fields without a mouse and record focus after save and after error recovery. | No automatic claim of WCAG conformance. |
| [Q86](https://tanduna.com/projects/patchwork-studio/quests/tsk_f4a29948f5266a88e743948d01cae75f) | [#101](https://github.com/thepianistdirector/patchwork-studio/issues/101) | Q56 | Start a clean ARM64 test export and check its loopback health response after restart. | No real host configuration or certificate requests. |
| [Q87](https://tanduna.com/projects/patchwork-studio/quests/tsk_aa65ad17e2e3705fc9ca9687a53e5d27) | [#102](https://github.com/thepianistdirector/patchwork-studio/issues/102) | Q56, Q59 | Restart a non-root test container with a mounted volume and verify an earlier row. | No registry push or hosted deployment. |
| [Q88](https://tanduna.com/projects/patchwork-studio/quests/tsk_d281b851bcbd3ba86e19614cc2d51226) | [#103](https://github.com/thepianistdirector/patchwork-studio/issues/103) | Q61 | Inspect the dry-run tarball list before installing it in an empty test directory. | No package publication. |
| [Q89](https://tanduna.com/projects/patchwork-studio/quests/tsk_97bbdd636b2a0a52235a139e41103d6a) | [#104](https://github.com/thepianistdirector/patchwork-studio/issues/104) | Q56 | Disconnect a test adapter and inspect the public health response for leaked details. | No external monitoring service. |
| [Q90](https://tanduna.com/projects/patchwork-studio/quests/tsk_be56dfa8b0cb650550f32272b5614bed) | [#105](https://github.com/thepianistdirector/patchwork-studio/issues/105) | Q50, Q61, Q63 | Leave onboarding halfway through, reload and resume without losing form edits. | No published timing result from a scripted run. |
| [Q91](https://tanduna.com/projects/patchwork-studio/quests/tsk_72bd4abd3251561df4eedaa45f6b98b6) | [#96](https://github.com/thepianistdirector/patchwork-studio/issues/96) | Q50, Q75, Q59, Q77 | Triage one invented request and verify it leaves the unassigned column exactly once. | No matching service or personal data. |
| [Q92](https://tanduna.com/projects/patchwork-studio/quests/tsk_85d76563a693787367c0aeb2e34999b2) | [#106](https://github.com/thepianistdirector/patchwork-studio/issues/106) | Q75, Q73, Q59 | Lend a sewing machine twice, return it, then lend it again across a local midnight. | No changes to the runtime fence. Block if the shared contract cannot enforce this rule. |
| [Q93](https://tanduna.com/projects/patchwork-studio/quests/tsk_ca480fbe79450f5565ef8e0729a16849) | [#107](https://github.com/thepianistdirector/patchwork-studio/issues/107) | Q65, Q76, Q59, Q79 | Fill the last seat, join the waitlist from the public form and cancel the holder. Check promotion and the reminder intent. | No live messaging or billing. |
| [Q94](https://tanduna.com/projects/patchwork-studio/quests/tsk_6fd0735b5e9ecd86acf32669b09a2a32) | [#108](https://github.com/thepianistdirector/patchwork-studio/issues/108) | Q74, Q67, Q59 | Compare quantities 4 and 5 and expiries today, in seven days and in eight days against a fixed local date. | No purchasing or real stock. Block the lists until shared numeric thresholds and relative date filters exist. |
| [Q100](https://tanduna.com/projects/patchwork-studio/quests/tsk_21824dcc0a7f402c9a56b68758cd1649) | [#109](https://github.com/thepianistdirector/patchwork-studio/issues/109) | Q20, Q52, Q59 | Check for a shared build-time registration interface before trying the phone field in the builder and runtime. | No dynamically loaded code or marketplace. |

## Q2 · Recover after a mistake

Rehearse an upgrade, reject a damaged backup, then restore a clean archive into an empty database and compare every row and history entry.

| Task | Issue | Needs | First check | Outside this change |
| --- | --- | --- | --- | --- |
| [Q11](https://tanduna.com/projects/patchwork-studio/quests/tsk_f5d9ecd1e60a55f5aac56b18316c7a32) | [#13](https://github.com/thepianistdirector/patchwork-studio/issues/13) | Q13, Q27, Q33 | Rename a populated field by stable ID and compare rows after applying and reverting the plan. | No live Postgres round-trip or recovery of deleted values. |
| [Q12](https://tanduna.com/projects/patchwork-studio/quests/tsk_282e9819a94cfdb855ded512dd651d58) | [#14](https://github.com/thepianistdirector/patchwork-studio/issues/14) | Q27 | Tamper with an archive and prove restore leaves the target unchanged. | No changes to storage or CSV export. |
