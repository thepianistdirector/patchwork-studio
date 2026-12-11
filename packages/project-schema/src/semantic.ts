import { checkHook, checkLabel, checkOptions, checkSecrets } from "./policy.js";
import type {
  FieldDef,
  PatchworkProject,
  RelationDef,
  SchemaDiagnostic,
  SchemaValidationResult,
  TableDef
} from "./types.js";
import { validateProjectSchema } from "./validate.js";
import { webhookUrlProblem, type WebhookUrlProblem } from "./webhook-url.js";

const WEBHOOK_URL_MESSAGES: Record<WebhookUrlProblem, (id: string) => string> = {
  malformed: (id) => `Webhook '${id}' URL is malformed`,
  protocol: (id) => `Webhook '${id}' URL must use http or https protocol`,
  hostname: (id) => `Webhook '${id}' URL must include a non-empty hostname`,
  credentials: (id) => `Webhook '${id}' URL must not embed credentials; use secretEnvVar instead`
};

function checkUniqueId(
  seen: Map<string, string>,
  id: string,
  path: string,
  diagnostics: SchemaDiagnostic[]
): void {
  const firstPath = seen.get(id);
  if (firstPath !== undefined) {
    diagnostics.push({
      code: "DUPLICATE_ID",
      path,
      message: `Duplicate opaque ID '${id}' (already defined at ${firstPath})`
    });
    return;
  }
  seen.set(id, path);
}

function detectRelationCycles(
  relations: readonly RelationDef[],
  tableIds: ReadonlySet<string>,
  diagnostics: SchemaDiagnostic[]
): void {
  const adj = new Map<string, Array<{ to: string; relIdx: number; relId: string }>>();
  for (const [idx, rel] of relations.entries()) {
    if (!tableIds.has(rel.fromTableId) || !tableIds.has(rel.toTableId)) continue;
    if (rel.fromTableId === rel.toTableId) {
      diagnostics.push({
        code: "CIRCULAR_RELATION",
        path: `/relations/${idx}`,
        message: `Relation '${rel.id}' creates a self-referential cycle on table '${rel.fromTableId}'`
      });
      continue;
    }
    const list = adj.get(rel.fromTableId) ?? [];
    list.push({ to: rel.toTableId, relIdx: idx, relId: rel.id });
    adj.set(rel.fromTableId, list);
  }

  // 0 = unvisited, 1 = visiting, 2 = visited
  const state = new Map<string, number>();
  for (const node of adj.keys()) {
    if (state.has(node)) continue;
    const stack = [{ node, next: 0 }];
    state.set(node, 1);
    while (stack.length) {
      const frame = stack[stack.length - 1]!;
      const edge = adj.get(frame.node)?.[frame.next++];
      if (!edge) {
        state.set(frame.node, 2);
        stack.pop();
      } else if (state.get(edge.to) === 1) {
        diagnostics.push({
          code: "CIRCULAR_RELATION",
          path: `/relations/${edge.relIdx}`,
          message: `Relation '${edge.relId}' closes a circular dependency involving table '${edge.to}'`
        });
      } else if (!state.has(edge.to)) {
        state.set(edge.to, 1);
        stack.push({ node: edge.to, next: 0 });
      }
    }
  }
}

export function validateProjectSemantics(project: PatchworkProject): SchemaDiagnostic[] {
  const diagnostics: SchemaDiagnostic[] = [];
  const seenIds = new Map<string, string>();

  checkUniqueId(seenIds, project.projectId, "/projectId", diagnostics);

  const tablesById = new Map<string, TableDef>();
  const fieldsByTable = new Map<string, Map<string, FieldDef>>();

  const tableLabels = new Set<string>();
  for (const [tIdx, table] of project.tables.entries()) {
    checkLabel(tableLabels, table.label, `/tables/${tIdx}/label`, "TABLE", diagnostics);
    const fieldLabels = new Set<string>();
    checkUniqueId(seenIds, table.id, `/tables/${tIdx}/id`, diagnostics);
    if (!tablesById.has(table.id)) {
      tablesById.set(table.id, table);
    }
    const fieldMap = new Map<string, FieldDef>();
    for (const [fIdx, field] of table.fields.entries()) {
      checkUniqueId(seenIds, field.id, `/tables/${tIdx}/fields/${fIdx}/id`, diagnostics);
      const base = `/tables/${tIdx}/fields/${fIdx}`;
      checkLabel(fieldLabels, field.label, base + "/label", "FIELD", diagnostics);
      checkOptions(field, base, diagnostics);
      if (!fieldMap.has(field.id)) {
        fieldMap.set(field.id, field);
      }
    }
    if (!fieldsByTable.has(table.id)) {
      fieldsByTable.set(table.id, fieldMap);
    }
  }

  const relationsById = new Map<string, RelationDef>();
  for (const [rIdx, rel] of project.relations.entries()) {
    checkUniqueId(seenIds, rel.id, `/relations/${rIdx}/id`, diagnostics);
    if (!relationsById.has(rel.id)) {
      relationsById.set(rel.id, rel);
    }
    if (!tablesById.has(rel.fromTableId)) {
      diagnostics.push({
        code: "RELATION_SOURCE",
        path: `/relations/${rIdx}/fromTableId`,
        message: `Relation '${rel.id}' references unknown fromTableId '${rel.fromTableId}'`
      });
    }
    if (!tablesById.has(rel.toTableId)) {
      diagnostics.push({
        code: "RELATION_TARGET",
        path: `/relations/${rIdx}/toTableId`,
        message: `Relation '${rel.id}' references unknown toTableId '${rel.toTableId}'`
      });
    }
  }

  detectRelationCycles(project.relations, new Set(tablesById.keys()), diagnostics);

  for (const [fIdx, form] of project.forms.entries()) {
    checkUniqueId(seenIds, form.id, `/forms/${fIdx}/id`, diagnostics);
    const tableFields = fieldsByTable.get(form.tableId);
    if (!tableFields) {
      diagnostics.push({
        code: "FORM_TABLE",
        path: `/forms/${fIdx}/tableId`,
        message: `Form '${form.id}' references unknown tableId '${form.tableId}'`
      });
    } else {
      for (const [idx, fieldId] of form.fieldIds.entries()) {
        if (!tableFields.has(fieldId)) {
          diagnostics.push({
            code: "FORM_FIELD",
            path: `/forms/${fIdx}/fieldIds/${idx}`,
            message: `Form '${form.id}' references field '${fieldId}' not found on table '${form.tableId}'`
          });
        }
      }
    }
    for (const [idx, relId] of (form.relationIds ?? []).entries()) {
      const rel = relationsById.get(relId);
      if (!rel) {
        diagnostics.push({
          code: "FORM_RELATION",
          path: `/forms/${fIdx}/relationIds/${idx}`,
          message: `Form '${form.id}' references unknown relation '${relId}'`
        });
      } else if (rel.fromTableId !== form.tableId) {
        diagnostics.push({
          code: "FORM_RELATION_SOURCE",
          path: `/forms/${fIdx}/relationIds/${idx}`,
          message: `Form '${form.id}' references relation '${relId}' whose fromTableId is '${rel.fromTableId}', expected '${form.tableId}'`
        });
      }
    }
  }

  for (const [vIdx, view] of project.views.entries()) {
    checkUniqueId(seenIds, view.id, `/views/${vIdx}/id`, diagnostics);
    const tableFields = fieldsByTable.get(view.tableId);
    if (!tableFields) {
      diagnostics.push({
        code: "VIEW_TABLE",
        path: `/views/${vIdx}/tableId`,
        message: `View '${view.id}' references unknown tableId '${view.tableId}'`
      });
    } else {
      for (const [idx, fieldId] of view.visibleFieldIds.entries()) {
        if (!tableFields.has(fieldId)) {
          diagnostics.push({
            code: "VIEW_FIELD",
            path: `/views/${vIdx}/visibleFieldIds/${idx}`,
            message: `View '${view.id}' references visible field '${fieldId}' not found on table '${view.tableId}'`
          });
        }
      }
      for (const [idx, filter] of (view.filters ?? []).entries()) {
        if (!tableFields.has(filter.fieldId)) {
          diagnostics.push({
            code: "FILTER_FIELD",
            path: `/views/${vIdx}/filters/${idx}/fieldId`,
            message: `View '${view.id}' filter references field '${filter.fieldId}' not found on table '${view.tableId}'`
          });
        }
      }
      if (view.sort && !tableFields.has(view.sort.fieldId)) {
        diagnostics.push({
          code: "SORT_FIELD",
          path: `/views/${vIdx}/sort/fieldId`,
          message: `View '${view.id}' sort references field '${view.sort.fieldId}' not found on table '${view.tableId}'`
        });
      }
    }
    if (view.groupByRelationId !== undefined) {
      const rel = relationsById.get(view.groupByRelationId);
      if (!rel) {
        diagnostics.push({
          code: "GROUP_RELATION",
          path: `/views/${vIdx}/groupByRelationId`,
          message: `View '${view.id}' references unknown groupByRelationId '${view.groupByRelationId}'`
        });
      } else if (rel.fromTableId !== view.tableId) {
        diagnostics.push({
          code: "GROUP_RELATION_SOURCE",
          path: `/views/${vIdx}/groupByRelationId`,
          message: `View '${view.id}' groupByRelationId '${view.groupByRelationId}' starts at '${rel.fromTableId}', expected '${view.tableId}'`
        });
      }
    }
  }

  for (const [aIdx, action] of project.actions.entries()) {
    checkUniqueId(seenIds, action.id, `/actions/${aIdx}/id`, diagnostics);
    const targetFields = fieldsByTable.get(action.targetTableId);
    if (!targetFields) {
      diagnostics.push({
        code: "ACTION_TABLE",
        path: `/actions/${aIdx}/targetTableId`,
        message: `Action '${action.id}' references unknown targetTableId '${action.targetTableId}'`
      });
    } else {
      const statusField = targetFields.get(action.statusFieldId);
      if (!statusField) {
        diagnostics.push({
          code: "STATUS_FIELD",
          path: `/actions/${aIdx}/statusFieldId`,
          message: `Action '${action.id}' references unknown statusFieldId '${action.statusFieldId}' on table '${action.targetTableId}'`
        });
      } else if (
        statusField.type !== "enum" ||
        !statusField.options?.includes("pending") ||
        !statusField.options?.includes("confirmed")
      ) {
        diagnostics.push({
          code: "STATUS_TYPE",
          path: `/actions/${aIdx}/statusFieldId`,
          message: `Action '${action.id}' statusFieldId '${action.statusFieldId}' must be an enum including 'pending' and 'confirmed'`
        });
      }
    }

    const shiftRel = relationsById.get(action.shiftRelationId);
    if (!shiftRel) {
      diagnostics.push({
        code: "ACTION_RELATION",
        path: `/actions/${aIdx}/shiftRelationId`,
        message: `Action '${action.id}' references unknown shiftRelationId '${action.shiftRelationId}'`
      });
    } else {
      if (shiftRel.fromTableId !== action.targetTableId) {
        diagnostics.push({
          code: "ACTION_RELATION_SOURCE",
          path: `/actions/${aIdx}/shiftRelationId`,
          message: `Action '${action.id}' shiftRelationId '${action.shiftRelationId}' starts at '${shiftRel.fromTableId}', expected '${action.targetTableId}'`
        });
      }
      const shiftFields = fieldsByTable.get(shiftRel.toTableId);
      if (shiftFields) {
        const capField = shiftFields.get(action.capacityFieldId);
        if (!capField) {
          diagnostics.push({
            code: "CAPACITY_FIELD",
            path: `/actions/${aIdx}/capacityFieldId`,
            message: `Action '${action.id}' references unknown capacityFieldId '${action.capacityFieldId}' on shift table '${shiftRel.toTableId}'`
          });
        } else if (capField.type !== "integer") {
          diagnostics.push({
            code: "CAPACITY_TYPE",
            path: `/actions/${aIdx}/capacityFieldId`,
            message: `Action '${action.id}' capacityFieldId '${action.capacityFieldId}' must have type 'integer'`
          });
        }
      }
    }
  }

  for (const [wIdx, webhook] of project.webhooks.entries()) {
    checkUniqueId(seenIds, webhook.id, `/webhooks/${wIdx}/id`, diagnostics);
    checkHook(webhook, `/webhooks/${wIdx}`, diagnostics);
    const problem = webhookUrlProblem(webhook.url);
    if (problem !== null) {
      diagnostics.push({
        code: problem === "credentials" ? "WEBHOOK_EMBEDDED_CREDENTIALS" : "INVALID_WEBHOOK_URL",
        path: `/webhooks/${wIdx}/url`,
        message: WEBHOOK_URL_MESSAGES[problem](webhook.id)
      });
    }
  }

  return diagnostics;
}

export function validateProject(input: unknown): SchemaValidationResult {
  const schemaResult = validateProjectSchema(input);
  const secrets = checkSecrets(input);
  if (secrets.length) return { ok: false, diagnostics: secrets };
  if (!schemaResult.ok) {
    return schemaResult;
  }

  const semanticDiagnostics = validateProjectSemantics(schemaResult.project);
  if (semanticDiagnostics.length > 0) {
    return {
      ok: false,
      diagnostics: semanticDiagnostics
    };
  }

  return schemaResult;
}

export function checkProject(input: unknown): { ok: boolean; diagnostics: SchemaDiagnostic[] } {
  const result = validateProject(input);
  return result.ok ? { ok: true, diagnostics: [] } : result;
}
