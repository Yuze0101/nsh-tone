/**
 * Minimal zero-dependency schema builder for the NSH Tone GenUI catalog.
 *
 * The upstream `@tone-ui/json-render` catalog is written with Zod 4. NSH ships
 * no third-party runtime packages (QuickJS has no node_modules), so this module
 * implements the small schema surface the Tone catalog definitions use:
 * `z.object`, `z.string`, `z.number`, `z.boolean`, `z.enum`, `z.array`,
 * `z.union`, `z.literal`, `z.record`, `z.tuple`, `z.unknown`, `z.null`, chained
 * `.optional()`, `.nullable()`, `.describe()`, `.min()`, `.max()`, `.int()`,
 * `.positive()`, `.startsWith()`, `.strict()`, plus `safeParse` and
 * `toJSONSchema`. Validation is pure, deterministic and never compiles regexes
 * from model input (only `.startsWith` produces an escaped anchored pattern in
 * JSON Schema output).
 */

export type SchemaKind =
  | "string"
  | "number"
  | "boolean"
  | "null"
  | "literal"
  | "enum"
  | "object"
  | "array"
  | "tuple"
  | "record"
  | "union"
  | "unknown";

export interface SchemaIssue {
  readonly path: (string | number)[];
  readonly message: string;
}

export type SafeParseResult<T = unknown> =
  | { readonly success: true; readonly data: T }
  | { readonly success: false; readonly error: { readonly issues: readonly SchemaIssue[] } };

export interface SchemaInit {
  readonly kind: SchemaKind;
  readonly description?: string;
  readonly optional?: boolean;
  readonly nullable?: boolean;
  readonly strict?: boolean;
  readonly checks?: {
    readonly min?: number;
    readonly max?: number;
    readonly int?: boolean;
    readonly positive?: boolean;
    readonly startsWith?: string;
    readonly trim?: boolean;
  };
  readonly values?: readonly unknown[];
  readonly literal?: unknown;
  readonly shape?: Readonly<Record<string, Schema>>;
  readonly element?: Schema;
  readonly items?: readonly Schema[];
  readonly keySchema?: Schema;
  readonly valueSchema?: Schema;
  readonly branches?: readonly Schema[];
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value) as unknown;
  return proto === Object.prototype || proto === null;
}

function received(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (value === undefined) return "undefined";
  return typeof value;
}

function escapePatternLiteral(raw: string): string {
  return raw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export class Schema {
  readonly kind: SchemaKind;
  readonly description?: string;
  readonly optionalFlag: boolean;
  readonly nullableFlag: boolean;
  readonly strictFlag: boolean;
  readonly checks: NonNullable<SchemaInit["checks"]>;
  readonly values: readonly unknown[];
  readonly literalValue: unknown;
  readonly shape?: Readonly<Record<string, Schema>>;
  readonly element?: Schema;
  readonly items?: readonly Schema[];
  readonly keySchema?: Schema;
  readonly valueSchema?: Schema;
  readonly branches?: readonly Schema[];

  constructor(init: SchemaInit) {
    this.kind = init.kind;
    this.description = init.description;
    this.optionalFlag = init.optional === true;
    this.nullableFlag = init.nullable === true;
    this.strictFlag = init.strict === true;
    this.checks = init.checks ?? {};
    this.values = init.values ?? [];
    this.literalValue = init.literal;
    this.shape = init.shape;
    this.element = init.element;
    this.items = init.items;
    this.keySchema = init.keySchema;
    this.valueSchema = init.valueSchema;
    this.branches = init.branches;
  }

  clone(patch: Partial<SchemaInit> = {}): Schema {
    return new Schema({
      kind: this.kind,
      description: this.description,
      optional: this.optionalFlag,
      nullable: this.nullableFlag,
      strict: this.strictFlag,
      checks: this.checks,
      values: this.values,
      literal: this.literalValue,
      shape: this.shape,
      element: this.element,
      items: this.items,
      keySchema: this.keySchema,
      valueSchema: this.valueSchema,
      branches: this.branches,
      ...patch,
    });
  }

  optional(): Schema {
    return this.clone({ optional: true });
  }

  nullable(): Schema {
    return this.clone({ nullable: true });
  }

  describe(text: string): Schema {
    return this.clone({ description: text });
  }

  min(n: number): Schema {
    return this.clone({ checks: { ...this.checks, min: n } });
  }

  max(n: number): Schema {
    return this.clone({ checks: { ...this.checks, max: n } });
  }

  int(): Schema {
    return this.clone({ checks: { ...this.checks, int: true } });
  }

  positive(): Schema {
    return this.clone({ checks: { ...this.checks, positive: true } });
  }

  startsWith(prefix: string): Schema {
    return this.clone({ checks: { ...this.checks, startsWith: prefix } });
  }

  trim(): Schema {
    return this.clone({ checks: { ...this.checks, trim: true } });
  }

  strict(): Schema {
    return this.clone({ strict: true });
  }

  /** Chainable union (e.g. `z.boolean().union([z.literal("indeterminate")])`). */
  union(more: readonly Schema[]): Schema {
    return new Schema({ kind: "union", branches: [this, ...more] });
  }

  /** Extends an object schema's shape (used by catalog theme tokens / chart references). */
  extend(shape: Readonly<Record<string, Schema>>): Schema {
    return this.clone({ shape: { ...(this.shape ?? {}), ...shape } });
  }

  safeParse(value: unknown): SafeParseResult {
    const issues: SchemaIssue[] = [];
    const data = this.validate(value, [], issues);
    if (issues.length > 0) return { success: false, error: { issues } };
    return { success: true, data };
  }

  private validate(value: unknown, path: readonly (string | number)[], issues: SchemaIssue[]): unknown {
    if (value === undefined) {
      if (this.optionalFlag) return undefined;
      issues.push({ path: [...path], message: `Invalid input: expected ${this.kind}, received undefined` });
      return undefined;
    }
    if (value === null) {
      if (this.nullableFlag) return null;
      issues.push({ path: [...path], message: `Invalid input: expected ${this.kind}, received null` });
      return undefined;
    }

    switch (this.kind) {
      case "unknown":
        return value;
      case "null":
        issues.push({ path: [...path], message: "Invalid input: expected null" });
        return undefined;
      case "boolean":
        if (typeof value !== "boolean") {
          issues.push({ path: [...path], message: `Invalid input: expected boolean, received ${received(value)}` });
          return undefined;
        }
        return value;
      case "literal":
        if (!Object.is(value, this.literalValue)) {
          issues.push({ path: [...path], message: `Invalid input: expected ${JSON.stringify(this.literalValue)}` });
          return undefined;
        }
        return value;
      case "enum":
        if (!this.values.includes(value)) {
          issues.push({
            path: [...path],
            message: `Invalid option: expected one of ${this.values.map((v) => JSON.stringify(v)).join("|")}`,
          });
          return undefined;
        }
        return value;
      case "string": {
        if (typeof value !== "string") {
          issues.push({ path: [...path], message: `Invalid input: expected string, received ${received(value)}` });
          return undefined;
        }
        let out = value;
        if (this.checks.trim) out = out.trim();
        if (this.checks.min !== undefined && out.length < this.checks.min) {
          issues.push({
            path: [...path],
            message: `Too small: expected string to have >=${this.checks.min} characters`,
          });
          return undefined;
        }
        if (this.checks.max !== undefined && out.length > this.checks.max) {
          issues.push({
            path: [...path],
            message: `Too big: expected string to have <=${this.checks.max} characters`,
          });
          return undefined;
        }
        if (this.checks.startsWith !== undefined && !out.startsWith(this.checks.startsWith)) {
          issues.push({
            path: [...path],
            message: `Invalid string: must start with "${this.checks.startsWith}"`,
          });
          return undefined;
        }
        return out;
      }
      case "number": {
        if (typeof value !== "number" || !Number.isFinite(value)) {
          issues.push({ path: [...path], message: `Invalid input: expected number, received ${received(value)}` });
          return undefined;
        }
        if (this.checks.int && !Number.isInteger(value)) {
          issues.push({ path: [...path], message: "Invalid input: expected int, received number" });
          return undefined;
        }
        if (this.checks.positive && value <= 0) {
          issues.push({ path: [...path], message: "Invalid input: expected number to be >0" });
          return undefined;
        }
        if (this.checks.min !== undefined && value < this.checks.min) {
          issues.push({ path: [...path], message: `Too small: expected number to be >=${this.checks.min}` });
          return undefined;
        }
        if (this.checks.max !== undefined && value > this.checks.max) {
          issues.push({ path: [...path], message: `Too big: expected number to be <=${this.checks.max}` });
          return undefined;
        }
        return value;
      }
      case "array": {
        if (!Array.isArray(value)) {
          issues.push({ path: [...path], message: `Invalid input: expected array, received ${received(value)}` });
          return undefined;
        }
        if (this.checks.min !== undefined && value.length < this.checks.min) {
          issues.push({ path: [...path], message: `Too small: expected array to have >=${this.checks.min} items` });
          return undefined;
        }
        if (this.checks.max !== undefined && value.length > this.checks.max) {
          issues.push({ path: [...path], message: `Too big: expected array to have <=${this.checks.max} items` });
          return undefined;
        }
        return value.map((item, index) =>
          this.element ? this.element!.validate(item, [...path, index], issues) : item,
        );
      }
      case "tuple": {
        if (!Array.isArray(value)) {
          issues.push({ path: [...path], message: `Invalid input: expected tuple, received ${received(value)}` });
          return undefined;
        }
        const items = this.items ?? [];
        if (value.length !== items.length) {
          issues.push({
            path: [...path],
            message: `Invalid input: expected tuple of length ${items.length}, received ${value.length}`,
          });
          return undefined;
        }
        return items.map((itemSchema, index) =>
          itemSchema.validate(value[index], [...path, index], issues),
        );
      }
      case "record": {
        if (!isPlainRecord(value)) {
          issues.push({ path: [...path], message: `Invalid input: expected record, received ${received(value)}` });
          return undefined;
        }
        const out: Record<string, unknown> = {};
        for (const [key, entry] of Object.entries(value)) {
          if (this.keySchema) this.keySchema.validate(key, [...path, key], issues);
          out[key] = this.valueSchema ? this.valueSchema.validate(entry, [...path, key], issues) : entry;
        }
        return out;
      }
      case "object": {
        if (!isPlainRecord(value)) {
          issues.push({ path: [...path], message: `Invalid input: expected object, received ${received(value)}` });
          return undefined;
        }
        const shape = this.shape ?? {};
        const out: Record<string, unknown> = {};
        for (const [key, fieldSchema] of Object.entries(shape)) {
          const present = Object.hasOwn(value, key);
          if (!present) {
            if (!fieldSchema.optionalFlag) {
              fieldSchema.validate(undefined, [...path, key], issues);
            }
            continue;
          }
          const parsed = fieldSchema.validate(value[key], [...path, key], issues);
          if (parsed !== undefined) out[key] = parsed;
        }
        if (this.strictFlag) {
          for (const key of Object.keys(value)) {
            if (!Object.hasOwn(shape, key)) {
              issues.push({ path: [...path, key], message: `Unrecognized key: "${key}"` });
            }
          }
        }
        return out;
      }
      case "union": {
        const branches = this.branches ?? [];
        for (const branch of branches) {
          const attemptIssues: SchemaIssue[] = [];
          const parsed = branch.validate(value, path, attemptIssues);
          if (attemptIssues.length === 0) return parsed;
        }
        issues.push({ path: [...path], message: `Invalid input: expected union of ${branches.map((b) => b.kind).join("|")}` });
        return undefined;
      }
    }
  }
}

function objectShapeOf(schema: Schema): Readonly<Record<string, Schema>> | undefined {
  return schema.kind === "object" ? schema.shape : undefined;
}

/** Exposed for the catalog engine's strict-prop and dynamic-expression paths. */
export function schemaShape(schema: Schema | undefined): Readonly<Record<string, Schema>> | undefined {
  return schema ? objectShapeOf(schema) : undefined;
}

/** Whether a schema (ignoring optional/nullable wrappers) has the given kind. */
export function schemaKindOf(schema: Schema): SchemaKind {
  return schema.kind;
}

/** Whether a value is required by a schema (not `.optional()`). */
export function schemaIsOptional(schema: Schema): boolean {
  return schema.optionalFlag;
}

/** Converts a schema to draft 2020-12 JSON Schema for catalogs and A2UI. */
export function schemaToJsonSchema(
  schema: Schema,
  strict = false,
  refFor?: (schema: Schema) => string | undefined
): Record<string, unknown> {
  const ref = refFor?.(schema);
  if (ref) return { $ref: ref };
  const out: Record<string, unknown> = {};
  switch (schema.kind) {
    case "unknown":
      break;
    case "null":
      out.type = "null";
      break;
    case "boolean":
      out.type = "boolean";
      break;
    case "literal":
      out.const = schema.literalValue;
      break;
    case "enum":
      out.enum = [...schema.values];
      break;
    case "string": {
      out.type = "string";
      if (schema.checks.min !== undefined) out.minLength = schema.checks.min;
      if (schema.checks.max !== undefined) out.maxLength = schema.checks.max;
      if (schema.checks.startsWith !== undefined) {
        out.pattern = `^${escapePatternLiteral(schema.checks.startsWith)}`;
      }
      break;
    }
    case "number": {
      out.type = schema.checks.int ? "integer" : "number";
      if (schema.checks.positive) out.exclusiveMinimum = 0;
      if (schema.checks.min !== undefined) out.minimum = schema.checks.min;
      if (schema.checks.max !== undefined) out.maximum = schema.checks.max;
      break;
    }
    case "array": {
      out.type = "array";
      if (schema.element) out.items = schemaToJsonSchema(schema.element, strict, refFor);
      if (schema.checks.min !== undefined) out.minItems = schema.checks.min;
      if (schema.checks.max !== undefined) out.maxItems = schema.checks.max;
      break;
    }
    case "tuple": {
      out.type = "array";
      const items = schema.items ?? [];
      out.prefixItems = items.map((item) => schemaToJsonSchema(item, strict, refFor));
      out.minItems = items.length;
      out.maxItems = items.length;
      break;
    }
    case "record": {
      out.type = "object";
      out.additionalProperties = schema.valueSchema ? schemaToJsonSchema(schema.valueSchema, strict, refFor) : true;
      break;
    }
    case "object": {
      out.type = "object";
      const shape = schema.shape ?? {};
      const properties: Record<string, unknown> = {};
      const required: string[] = [];
      for (const [key, fieldSchema] of Object.entries(shape)) {
        properties[key] = schemaToJsonSchema(fieldSchema, strict, refFor);
        if (!fieldSchema.optionalFlag) required.push(key);
      }
      out.properties = properties;
      if (required.length > 0) out.required = required;
      if (schema.strictFlag || strict) out.additionalProperties = false;
      break;
    }
    case "union":
      out.anyOf = (schema.branches ?? []).map((branch) => schemaToJsonSchema(branch, strict, refFor));
      break;
  }
  if (schema.nullableFlag) {
    if (out.type && typeof out.type === "string") {
      out.type = [out.type, "null"];
    } else {
      return { anyOf: [out, { type: "null" }], ...(schema.description ? { description: schema.description } : {}) };
    }
  }
  if (schema.description) out.description = schema.description;
  return out;
}

export type ZodType<T = unknown> = Schema;
export type ZodTypeAny = Schema;
export type ZodObject<T extends ZodRawShape = ZodRawShape> = Schema;
export type ZodRawShape = Record<string, Schema>;
export type infer<T extends Schema> = ReturnType<T["safeParse"]> extends { success: true; data: infer D } ? D : unknown;

function make(kind: SchemaKind, extra: Partial<SchemaInit> = {}): Schema {
  return new Schema({ kind, ...extra });
}

/** Zod-compatible builder facade used by the copied Tone catalog definitions. */
export const z = {
  string: (): Schema => make("string"),
  number: (): Schema => make("number"),
  boolean: (): Schema => make("boolean"),
  null: (): Schema => make("null"),
  unknown: (): Schema => make("unknown"),
  literal: (value: unknown): Schema => make("literal", { literal: value }),
  enum: (values: readonly unknown[]): Schema => make("enum", { values: [...values] }),
  object: (shape: Readonly<Record<string, Schema>>): Schema => make("object", { shape }),
  array: (element: Schema): Schema => make("array", { element }),
  tuple: (items: readonly Schema[]): Schema => make("tuple", { items }),
  union: (branches: readonly Schema[]): Schema => make("union", { branches }),
  record: (keySchema: Schema, valueSchema: Schema): Schema => make("record", { keySchema, valueSchema }),
  safeParse: (schema: Schema, value: unknown): SafeParseResult => schema.safeParse(value),
  toJSONSchema: (
    schema: Schema,
    _options?: { readonly target?: string; readonly [key: string]: unknown }
  ): Record<string, unknown> => schemaToJsonSchema(schema),
};

export default z;
