---
name: patchwork-studio-contribution
description: Scope, implement, or review Patchwork Studio contributions for its portable visual builder. Use for project-schema, editor, preview/export runtime, SQLite workflow, local access-control, extension, and acceptance-test work; do not use for unrelated visual builders.
---

# Patchwork Studio Contribution

Build the smallest coherent contribution that preserves an inspectable project file and a portable exported app. Treat roadmap prose as intent, not execution authority.

## Establish the task boundary

Before editing, inspect repository instructions, branch, HEAD, status, and active work. Require a current task revision with a real repository identity and base commit, chosen model and any approved fallback, goal, acceptance criteria, allowed and prohibited paths, commands, network policy, secret scope, maximum permissions, and expected artifact. A null repository/base or missing execution field means the task is not runnable. Never infer permission to install dependencies, use credentials, commit, push, open a pull request, publish, deploy, or change provider state. Never substitute a model or broaden scope silently.

## Preserve one application contract

Keep the canonical app definition as versioned, human-readable JSON. Tables, fields, relations, forms, views, actions, and records use stable opaque IDs; labels and order are presentation. Run JSON Schema and semantic reference validation before save, preview, migration, or export. Broken, circular, incompatible, destructive, newer-version, and unknown-extension cases must produce structured diagnostics and preserve the last valid source.

Preview and export must invoke the same shared interpreter, field codecs, query compiler, action executor, runtime UI, and SQLite adapter. Preview uses a disposable isolated database, binds to localhost, displays `PREVIEW`, and never counts as deployment evidence. Compare preview and export using the same scenario inputs and persisted-state assertions; package reuse alone is insufficient parity proof.

## Protect capacity and local data

For v1, capacity equals confirmed signup records: one confirmed signup consumes one seat. The generic number/count field is informational and never multiplies capacity.

Confirmation is the only capacity-changing signup transition. Execute it in one SQLite `BEGIN IMMEDIATE` transaction: reload signup and shift, count current confirmations, enforce pending status and remaining capacity, update status, append the logical action result, then commit or roll back together. Use prepared statements, idempotency, bounded busy handling, and concurrency tests.

Enforce record-edit policy on the server. Generic edits may allow approved contact, availability, and informational count fields. Reject status, selected-shift, shift-capacity, identity/version, and action-history fields, including direct API and mixed allowed/prohibited patches. Test bypasses for pending and confirmed signups, shift moves, capacity edits, count-only edits, races, retries, and interruption.

Anonymous access is limited to the configured signup form and submission. Coordinator reads and mutations require the local coordinator capability and valid server session. Check host/origin and CSRF protections at mutation boundaries, rotate and expire sessions, redact logs, and default to localhost. Network exposure requires explicit operator configuration and TLS; it is not implied by local success.

## Treat extensions as trusted source

Project JSON is declarative data and cannot contain executable code. In-repository renderer implementations are trusted, reviewed application source running with app privileges; the registry and schema are not a sandbox. Do not load remote packages or unreviewed runtime plugins. Require configuration schema, validation, editor/runtime rendering, export support, compatibility, migration, license/provenance, failure behavior, and focused tests for each accepted extension.

## Require executable evidence

When these editor tasks are in scope, their writable Playwright specs and filtered commands are:

- Data model: `apps/studio/e2e/data-model.spec.ts`; `pnpm e2e --project=studio --grep data-model`
- Relations: `apps/studio/e2e/relations.spec.ts`; `pnpm e2e --project=studio --grep relations`
- Form builder: `apps/studio/e2e/form-builder.spec.ts`; `pnpm e2e --project=studio --grep form-builder`
- Saved views: `apps/studio/e2e/saved-views.spec.ts`; `pnpm e2e --project=studio --grep saved-views`
- Action editor: `apps/studio/e2e/action-editor.spec.ts`; `pnpm e2e --project=studio --grep action-editor`

Each filter must discover and execute at least one relevant assertion-bearing test; zero tests fails the task. Run focused checks first, then every required task command. Report actual changed paths, base, commands, pass/fail/not-run results, runtime evidence, and remaining gates. Local simulation is not hosted CI, and a local candidate is not a release.
