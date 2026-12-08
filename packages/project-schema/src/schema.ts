export const projectJsonSchema = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "https://patchwork-studio.org/schemas/project.v1.schema.json",
  title: "Patchwork Studio Project Definition (v1)",
  type: "object",
  additionalProperties: false,
  required: [
    "schemaVersion",
    "projectId",
    "name",
    "revision",
    "storage",
    "tables",
    "relations",
    "forms",
    "views",
    "actions",
    "webhooks"
  ],
  properties: {
    schemaVersion: {
      const: 1
    },
    projectId: { $ref: "#/$defs/opaqueId" },
    name: { type: "string", minLength: 1, maxLength: 160 },
    revision: { type: "integer", minimum: 1 },
    storage: { $ref: "#/$defs/storageConfig" },
    tables: {
      type: "array",
      minItems: 1,
      items: { $ref: "#/$defs/tableDef" }
    },
    relations: {
      type: "array",
      items: { $ref: "#/$defs/relationDef" }
    },
    forms: {
      type: "array",
      items: { $ref: "#/$defs/formDef" }
    },
    views: {
      type: "array",
      items: { $ref: "#/$defs/viewDef" }
    },
    actions: {
      type: "array",
      items: { $ref: "#/$defs/actionDef" }
    },
    webhooks: {
      type: "array",
      items: { $ref: "#/$defs/webhookDef" }
    }
  },
  $defs: {
    opaqueId: {
      type: "string",
      minLength: 2,
      maxLength: 64,
      pattern: "^[a-zA-Z0-9][a-zA-Z0-9_-]*$"
    },
    envVarName: {
      type: "string",
      minLength: 1,
      maxLength: 128,
      pattern: "^[A-Z][A-Z0-9_]*$"
    },
    storageConfig: {
      oneOf: [
        {
          type: "object",
          additionalProperties: false,
          required: ["adapter", "sqlite"],
          properties: {
            adapter: { const: "sqlite" },
            sqlite: {
              type: "object",
              additionalProperties: false,
              required: ["filename"],
              properties: {
                filename: { type: "string", minLength: 1, maxLength: 256 }
              }
            }
          }
        },
        {
          type: "object",
          additionalProperties: false,
          required: ["adapter", "postgres"],
          properties: {
            adapter: { const: "postgres" },
            postgres: {
              type: "object",
              additionalProperties: false,
              required: ["connectionStringEnvVar"],
              properties: {
                connectionStringEnvVar: { $ref: "#/$defs/envVarName" },
                schema: {
                  type: "string",
                  minLength: 1,
                  maxLength: 63,
                  pattern: "^[a-zA-Z_][a-zA-Z0-9_]*$"
                }
              }
            }
          }
        }
      ]
    },
    fieldDef: {
      oneOf: [
        {
          type: "object",
          additionalProperties: false,
          required: ["id", "label", "type", "required", "options"],
          properties: {
            id: { $ref: "#/$defs/opaqueId" },
            label: { type: "string", minLength: 1, maxLength: 120 },
            type: { const: "enum" },
            required: { type: "boolean" },
            options: {
              type: "array",
              minItems: 1,
              uniqueItems: true,
              items: { type: "string", minLength: 1, maxLength: 80 }
            },
            helpText: { type: "string", maxLength: 300 }
          }
        },
        {
          type: "object",
          additionalProperties: false,
          required: ["id", "label", "type", "required"],
          properties: {
            id: { $ref: "#/$defs/opaqueId" },
            label: { type: "string", minLength: 1, maxLength: 120 },
            type: {
              type: "string",
              enum: ["text", "email", "integer", "number", "boolean", "date"]
            },
            required: { type: "boolean" },
            helpText: { type: "string", maxLength: 300 }
          }
        }
      ]
    },
    tableDef: {
      type: "object",
      additionalProperties: false,
      required: ["id", "label", "fields"],
      properties: {
        id: { $ref: "#/$defs/opaqueId" },
        label: { type: "string", minLength: 1, maxLength: 120 },
        fields: {
          type: "array",
          minItems: 1,
          items: { $ref: "#/$defs/fieldDef" }
        }
      }
    },
    relationDef: {
      type: "object",
      additionalProperties: false,
      required: ["id", "label", "fromTableId", "toTableId", "cardinality", "required"],
      properties: {
        id: { $ref: "#/$defs/opaqueId" },
        label: { type: "string", minLength: 1, maxLength: 120 },
        fromTableId: { $ref: "#/$defs/opaqueId" },
        toTableId: { $ref: "#/$defs/opaqueId" },
        cardinality: { const: "many-to-one" },
        required: { type: "boolean" }
      }
    },
    formDef: {
      type: "object",
      additionalProperties: false,
      required: ["id", "label", "tableId", "access", "fieldIds"],
      properties: {
        id: { $ref: "#/$defs/opaqueId" },
        label: { type: "string", minLength: 1, maxLength: 120 },
        tableId: { $ref: "#/$defs/opaqueId" },
        access: { type: "string", enum: ["anonymous", "coordinator"] },
        fieldIds: {
          type: "array",
          minItems: 1,
          uniqueItems: true,
          items: { $ref: "#/$defs/opaqueId" }
        },
        relationIds: {
          type: "array",
          uniqueItems: true,
          items: { $ref: "#/$defs/opaqueId" }
        }
      }
    },
    viewFilterDef: {
      type: "object",
      additionalProperties: false,
      required: ["fieldId", "op", "value"],
      properties: {
        fieldId: { $ref: "#/$defs/opaqueId" },
        op: { type: "string", enum: ["eq", "neq"] },
        value: {
          oneOf: [{ type: "string" }, { type: "number" }, { type: "boolean" }]
        }
      }
    },
    viewSortDef: {
      type: "object",
      additionalProperties: false,
      required: ["fieldId", "direction"],
      properties: {
        fieldId: { $ref: "#/$defs/opaqueId" },
        direction: { type: "string", enum: ["asc", "desc"] }
      }
    },
    viewDef: {
      type: "object",
      additionalProperties: false,
      required: ["id", "label", "tableId", "access", "visibleFieldIds"],
      properties: {
        id: { $ref: "#/$defs/opaqueId" },
        label: { type: "string", minLength: 1, maxLength: 120 },
        tableId: { $ref: "#/$defs/opaqueId" },
        access: { const: "coordinator" },
        visibleFieldIds: {
          type: "array",
          minItems: 1,
          uniqueItems: true,
          items: { $ref: "#/$defs/opaqueId" }
        },
        filters: {
          type: "array",
          items: { $ref: "#/$defs/viewFilterDef" }
        },
        sort: { $ref: "#/$defs/viewSortDef" },
        groupByRelationId: { $ref: "#/$defs/opaqueId" }
      }
    },
    actionDef: {
      type: "object",
      additionalProperties: false,
      required: [
        "id",
        "label",
        "kind",
        "targetTableId",
        "shiftRelationId",
        "statusFieldId",
        "capacityFieldId",
        "confirmationText"
      ],
      properties: {
        id: { $ref: "#/$defs/opaqueId" },
        label: { type: "string", minLength: 1, maxLength: 120 },
        kind: { const: "confirm-signup" },
        targetTableId: { $ref: "#/$defs/opaqueId" },
        shiftRelationId: { $ref: "#/$defs/opaqueId" },
        statusFieldId: { $ref: "#/$defs/opaqueId" },
        capacityFieldId: { $ref: "#/$defs/opaqueId" },
        confirmationText: { type: "string", minLength: 1, maxLength: 300 }
      }
    },
    webhookDef: {
      type: "object",
      additionalProperties: false,
      required: ["id", "label", "event", "url", "enabled"],
      properties: {
        id: { $ref: "#/$defs/opaqueId" },
        label: { type: "string", minLength: 1, maxLength: 120 },
        event: { type: "string", enum: ["signup.created", "signup.confirmed"] },
        url: {
          type: "string",
          minLength: 8,
          maxLength: 2048,
          pattern:
            "^https?://([a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*|\\[[0-9a-fA-F:]+\\])(:[0-9]{1,5})?(/\\S*)?$"
        },
        enabled: { type: "boolean" },
        secretEnvVar: { $ref: "#/$defs/envVarName" }
      }
    }
  }
} as const;
