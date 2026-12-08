export const PROJECT_SCHEMA_VERSION = 1 as const;

export type OpaqueId = string;

export type FieldType =
  | "text"
  | "email"
  | "integer"
  | "number"
  | "boolean"
  | "date"
  | "enum";

export type ScalarFieldType = Exclude<FieldType, "enum">;

export interface BaseFieldDef {
  id: OpaqueId;
  label: string;
  required: boolean;
  helpText?: string;
}

export interface EnumFieldDef extends BaseFieldDef {
  type: "enum";
  options: string[];
}

export interface ScalarFieldDef extends BaseFieldDef {
  type: ScalarFieldType;
  options?: never;
}

export type FieldDef = EnumFieldDef | ScalarFieldDef;

export interface TableDef {
  id: OpaqueId;
  label: string;
  fields: FieldDef[];
}

export interface RelationDef {
  id: OpaqueId;
  label: string;
  fromTableId: OpaqueId;
  toTableId: OpaqueId;
  cardinality: "many-to-one";
  required: boolean;
}

export interface FormDef {
  id: OpaqueId;
  label: string;
  tableId: OpaqueId;
  access: "anonymous" | "coordinator";
  fieldIds: OpaqueId[];
  relationIds?: OpaqueId[];
}

export interface ViewFilterDef {
  fieldId: OpaqueId;
  op: "eq" | "neq";
  value: string | number | boolean;
}

export interface ViewSortDef {
  fieldId: OpaqueId;
  direction: "asc" | "desc";
}

export interface ViewDef {
  id: OpaqueId;
  label: string;
  tableId: OpaqueId;
  access: "coordinator";
  visibleFieldIds: OpaqueId[];
  filters?: ViewFilterDef[];
  sort?: ViewSortDef;
  groupByRelationId?: OpaqueId;
}

export interface ConfirmSignupActionDef {
  id: OpaqueId;
  label: string;
  kind: "confirm-signup";
  targetTableId: OpaqueId;
  shiftRelationId: OpaqueId;
  statusFieldId: OpaqueId;
  capacityFieldId: OpaqueId;
  confirmationText: string;
}

export type ActionDef = ConfirmSignupActionDef;

export type WebhookEvent = "signup.created" | "signup.confirmed";

export interface WebhookDef {
  id: OpaqueId;
  label: string;
  event: WebhookEvent;
  url: string;
  enabled: boolean;
  secretEnvVar?: string;
}

export interface SqliteStorageConfig {
  adapter: "sqlite";
  sqlite: {
    filename: string;
  };
}

export interface PostgresStorageConfig {
  adapter: "postgres";
  postgres: {
    connectionStringEnvVar: string;
    schema?: string;
  };
}

export type StorageConfig = SqliteStorageConfig | PostgresStorageConfig;

export interface PatchworkProject {
  schemaVersion: typeof PROJECT_SCHEMA_VERSION;
  projectId: OpaqueId;
  name: string;
  revision: number;
  storage: StorageConfig;
  tables: TableDef[];
  relations: RelationDef[];
  forms: FormDef[];
  views: ViewDef[];
  actions: ActionDef[];
  webhooks: WebhookDef[];
}

export interface SchemaDiagnostic {
  code: string;
  path: string;
  message: string;
}

export type SchemaValidationResult =
  | { ok: true; project: PatchworkProject }
  | { ok: false; diagnostics: SchemaDiagnostic[] };
