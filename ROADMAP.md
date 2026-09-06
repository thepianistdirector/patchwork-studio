> Historical initial outline. The expanded 10-wave, 40-task plan is being reviewed on [Tanduna](https://tanduna.com/projects/patchwork-studio/roadmap). These original task identities are retained for history; they are not a claim of approved or completed work.

# Patchwork Studio roadmap

This is a proposed plan for a project starting from zero. Every item below is unimplemented. The order expresses dependencies, not dates or delivery promises. No token or developer-time estimates are configured.

## Before implementation

- Confirm the first implementation approach and repository structure in a GitHub issue.
- Convert the selected task into a bounded issue with affected paths, validation commands, and review evidence.
- Preserve the dependency order unless a maintainer records a reason to change it.
- Keep task state honest: documentation alone does not complete an implementation task.

## Wave 1: Shape the data and form

**Outcome:** A builder can define the volunteer workflow and collect valid signup records in preview.

### PS-01 — Define the portable app project and data model

**Status:** Planned; implementation has not started.  
**Dependencies:** No preceding task in this draft plan; repository setup and maintainer scoping still come first.  
**Goal:** Create a versioned project model for tables, fields, relations, forms, views, actions, and sample records using a small documented component vocabulary.

**Acceptance criteria**

- [ ] A builder can create the volunteer and shift tables with stable field identities.
- [ ] Relations preserve target table and record identity through rename and reorder operations.
- [ ] Unsupported or circular definitions produce an understandable editor error rather than a broken preview.
- [ ] The saved project can be inspected and versioned independently of the builder UI.

Before work starts, a maintainer must turn this plan into a scoped GitHub issue with the chosen implementation approach, affected paths, and validation commands. Estimates are not configured.

### PS-02 — Build forms with live validation

**Status:** Planned; implementation has not started.  
**Dependencies:** PS-01  
**Goal:** Create a visual form builder and runtime for the milestone field types, required values, relations, and shift-capacity rule.

**Acceptance criteria**

- [ ] A builder can add, label, reorder, require, and preview every milestone field type.
- [ ] Submitted records use the same field and validation definitions shown in the builder.
- [ ] Capacity and required-field failures explain the specific value or shift that blocks submission.
- [ ] Labels, help, errors, and controls are keyboard and screen-reader usable.

Before work starts, a maintainer must turn this plan into a scoped GitHub issue with the chosen implementation approach, affected paths, and validation commands. Estimates are not configured.

## Wave 2: Operate the workflow

**Outcome:** A coordinator can inspect, filter, and explicitly confirm eligible signups without hidden automation.

### PS-03 — Create coordinator tables and saved views

**Status:** Planned; implementation has not started.  
**Dependencies:** PS-01, PS-02  
**Goal:** Build a table view that selects columns, sorts, filters, groups by shift, and saves its configuration without changing underlying records.

**Acceptance criteria**

- [ ] The coordinator can distinguish pending and confirmed signups and see each volunteer's selected shift.
- [ ] Sort, filter, group, and visible-column settings persist as a named view.
- [ ] Changing a view never deletes or silently edits source records.
- [ ] Empty, large-label, no-result, and narrow-layout states remain understandable.

Before work starts, a maintainer must turn this plan into a scoped GitHub issue with the chosen implementation approach, affected paths, and validation commands. Estimates are not configured.

### PS-04 — Add explicit workflow actions

**Status:** Planned; implementation has not started.  
**Dependencies:** PS-01, PS-02, PS-03  
**Goal:** Define bounded, inspectable actions and implement the first action that confirms a pending signup only when its shift still has capacity.

**Acceptance criteria**

- [ ] The builder shows the action trigger, target record, conditions, field changes, and confirmation text.
- [ ] Confirming a signup checks current shift capacity and changes only the declared status field.
- [ ] A blocked or failed action leaves the record unchanged and explains why.
- [ ] The action history records what ran and its result without pretending an external side effect occurred.

Before work starts, a maintainer must turn this plan into a scoped GitHub issue with the chosen implementation approach, affected paths, and validation commands. Estimates are not configured.

## Wave 3: Export a real app

**Outcome:** The volunteer app runs outside the builder and becomes a trustworthy template for future contributors.

### PS-05 — Export and run the volunteer app

**Status:** Planned; implementation has not started.  
**Dependencies:** PS-01, PS-02, PS-03, PS-04  
**Goal:** Export the project definition, runtime, local data setup, and documented start command as an app that runs without the builder service.

**Acceptance criteria**

- [ ] The exported app reproduces the signup form, coordinator views, validation, and confirmation action.
- [ ] A fresh local environment can start the app using only the exported bundle and documented prerequisites.
- [ ] Export reports unsupported project elements before writing a bundle labeled complete.
- [ ] Re-exporting after a project change produces a traceable new bundle without altering prior exports.

Before work starts, a maintainer must turn this plan into a scoped GitHub issue with the chosen implementation approach, affected paths, and validation commands. Estimates are not configured.

### PS-06 — Ship the volunteer template and contributor contract

**Status:** Planned; implementation has not started.  
**Dependencies:** PS-01, PS-02, PS-03, PS-04, PS-05  
**Goal:** Turn the milestone project into an inspectable template and document how contributors can add bounded fields, views, actions, adapters, and templates.

**Acceptance criteria**

- [ ] Creating from the volunteer template yields the same editable project model as building it manually.
- [ ] Template sample data is clearly fictional and can be removed without breaking the app definition.
- [ ] Extension documentation defines configuration, runtime behavior, export support, compatibility, and failure handling.
- [ ] A second small template can reuse the component vocabulary without changes to the core project format.

Before work starts, a maintainer must turn this plan into a scoped GitHub issue with the chosen implementation approach, affected paths, and validation commands. Estimates are not configured.


## Completion evidence

A task can be marked complete only after its acceptance criteria are demonstrated in the repository, the relevant checks pass, and a human maintainer accepts the pull request. A generated patch, agent report, or local claim is not completion evidence by itself.
