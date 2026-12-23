/** The inputs of a module of a harness as a form: reading and changing a value by its path, and the shape its schema gives. No screen here. */
export interface Schema { type?: string | string[]; properties?: Record<string, Schema>; items?: Schema; additionalProperties?: boolean | Schema; required?: string[]; enum?: (string | number)[] }
export type Path = (string | number)[];
export type Shape = "object" | "array" | "number" | "boolean" | "text";

/** `boards[0].simultaneity`: how the API names a place of the inputs. */
export const pathText = (path: Path) => path.reduce<string>((s, k) => (typeof k === "number" ? `${s}[${k}]` : s ? `${s}.${k}` : k), "");

/** The same data with a value changed. What was read is never touched; a container still empty is made on the way. */
export function setAt(data: unknown, path: Path, value: unknown): unknown {
  if (path.length === 0) return value;
  const [k, ...rest] = path;
  if (typeof k === "number") {
    const list = Array.isArray(data) ? [...data] : [];
    list[k] = setAt(list[k], rest, value);
    return list;
  }
  const obj = (data && typeof data === "object" ? data : {}) as Record<string, unknown>;
  return { ...obj, [k]: setAt(obj[k], rest, value) };
}

const typesOf = (s?: Schema) => (Array.isArray(s?.type) ? s!.type : s?.type ? [s.type] : []).filter((x) => x !== "null");

export function shapeOf(value: unknown, schema?: Schema): Shape {
  const types = typesOf(schema);
  if (types.includes("object") || schema?.properties) return "object";
  if (types.includes("array")) return "array";
  if (types.includes("string")) return "text";
  if (types.includes("number") || types.includes("integer")) return "number";
  if (types.includes("boolean")) return "boolean";
  if (Array.isArray(value)) return "array";
  if (value && typeof value === "object") return "object";
  return typeof value === "number" ? "number" : typeof value === "boolean" ? "boolean" : "text";
}

/** The fields of an object: the ones it has, then the ones its schema knows. */
export function keysOf(value: unknown, schema?: Schema): string[] {
  const has = value && typeof value === "object" && !Array.isArray(value) ? Object.keys(value) : [];
  return [...has, ...Object.keys(schema?.properties ?? {}).filter((k) => !has.includes(k))];
}

export const schemaOf = (schema: Schema | undefined, key: string): Schema | undefined => schema?.properties?.[key] ?? (typeof schema?.additionalProperties === "object" ? schema.additionalProperties : undefined);

/** The same shape with nothing filled in: a new row asks for the same as the ones there are. */
export function blank(value: unknown, schema?: Schema): unknown {
  const shape = shapeOf(value, schema);
  if (shape === "array") return [];
  if (shape !== "object") return null;
  return Object.fromEntries(keysOf(value, schema).filter((k) => (value as Record<string, unknown> | null)?.[k] !== undefined || schema?.required?.includes(k)).map((k) => [k, blank((value as Record<string, unknown> | null)?.[k], schemaOf(schema, k))]));
}

/** What was typed in a field of numbers: the number (decimals with a comma or a point), nothing, or the text as it is, which is not a number. */
export function toNumber(text: string): number | string | null {
  const s = text.trim();
  if (!s) return null;
  return /^[+-]?\d+([.,]\d+)?(e[+-]?\d+)?$/i.test(s) ? Number(s.replace(",", ".")) : text;
}

/** The places where a number is asked for and something else was typed. */
export function notNumbers(value: unknown, schema?: Schema, path: Path = []): string[] {
  const shape = shapeOf(value, schema);
  if (shape === "number") return typeof value === "string" ? [pathText(path)] : [];
  if (Array.isArray(value)) return value.flatMap((v, i) => notNumbers(v, schema?.items, [...path, i]));
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => notNumbers(v, schemaOf(schema, k), [...path, k]));
  return [];
}

/** What stopped a calculation, when the harness names the place: `load-schedule.main_simultaneity: expected a number`. */
export function stoppedAt(detail: string, modules: string[]): { module: string; path: string } | null {
  const m = /^\s*([a-z0-9-]+)\.([^\s:]+):/m.exec(detail);
  return m && modules.includes(m[1]) ? { module: m[1], path: m[2] } : null;
}

/** The last field a path names: `boards[0].simultaneity` is simultaneity. */
export const lastField = (path: string) => path.replace(/\[\d+\]/g, "").split(".").pop() ?? path;
