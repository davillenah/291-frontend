import { useEffect, useRef, useState } from "react";
import { ApiError, JSON_HEADERS, State, api, choicesOf, errorText, fieldName, moduleName, useApi, useI18n, valueName } from "@epc/ui";
import { Path, Schema, blank, keysOf, notNumbers, pathText, schemaOf, setAt, shapeOf, toNumber } from "./harnessForm";

interface InputsView { version: string; data: Record<string, unknown>; missing: string[]; schema: Schema | null }
interface Form { discipline: string; module: string; errors: Record<string, string>; canWrite: boolean; set: (path: Path, value: unknown) => void }

/** The data a module of a harness asks for, as a form made from its schema. Nothing is assumed: what is left empty is still to be filled in. */
export default function HarnessInputs({ url, discipline, module, canWrite, onDirty, onSaved, onClose }: { url: string; discipline: string; module: string; canWrite: boolean; onDirty: (dirty: boolean) => void; onSaved: () => void; onClose: () => void }) {
  const { t, lang } = useI18n();
  const [rev, setRev] = useState(0);
  const read = useApi<InputsView>(`${url}/inputs/${encodeURIComponent(module)}?r=${rev}`);
  const [view, setView] = useState<InputsView | null>(null);
  const [data, setData] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [note, setNote] = useState<{ tone: "ok" | "bad"; text: string } | null>(null);
  const [stale, setStale] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (read.data) { setView(read.data); setData(read.data.data); } }, [read.data]);
  const top = useRef<HTMLElement>(null);
  const ready = !!view;
  useEffect(() => { if (ready) top.current?.scrollIntoView?.({ block: "start" }); }, [ready]);          // it opens above lists that are long
  if (!view) return <State loading={read.loading} error={read.error} />;

  const schema = view.schema ?? undefined;
  const set = (path: Path, value: unknown) => {
    setData((d) => setAt(d, path, value) as Record<string, unknown>);
    setErrors((e) => { const { [pathText(path)]: _fixed, ...rest } = e; return rest; });
    setNote(null);
    onDirty(true);
  };
  const reload = () => { setStale(false); setErrors({}); setNote(null); onDirty(false); setRev((r) => r + 1); };
  const save = async () => {
    const wrong = notNumbers(data, schema);
    if (wrong.length) { setErrors(Object.fromEntries(wrong.map((p) => [p, t("har.notNumber")]))); setNote({ tone: "bad", text: t("har.review") }); return; }
    setBusy(true);
    try {
      const saved = await api<InputsView>(`${url}/inputs/${encodeURIComponent(module)}`, { method: "PUT", headers: JSON_HEADERS, body: JSON.stringify({ version: view.version, data }) });
      setView(saved); setData(saved.data); setErrors({}); setNote({ tone: "ok", text: t("har.saved") });
      onDirty(false);
      onSaved();
    } catch (e) {
      const fields = e instanceof ApiError ? e.fieldErrors : {};
      if (e instanceof ApiError && e.status === 409) { setStale("version" in fields); setNote({ tone: "bad", text: t("version" in fields ? "har.changed" : "har.busy") }); }
      else if (Object.keys(fields).length) { setErrors(fields); setNote({ tone: "bad", text: t("har.review") }); }
      else setNote({ tone: "bad", text: errorText(e) });
    } finally { setBusy(false); }
  };
  return (
    <section ref={top} className="card" aria-label={moduleName(module, lang)}>
      <div className="row between">
        <h2 style={{ margin: 0 }}>{moduleName(module, lang)}</h2>
        <button onClick={onClose}>{t("har.close")}</button>
      </div>
      <p className="muted small">{view.missing.length ? t("har.left").replace("{n}", String(view.missing.length)) : t("har.complete")} {canWrite && t("har.formHelp")}</p>
      <div className="harform"><Node form={{ discipline, module, errors, canWrite, set }} value={data} schema={schema} path={[]} /></div>
      {Object.entries(errors).filter(([p]) => !shown(p, data, schema)).map(([p, m]) => <small key={p} className="err">{p}: {m}</small>)}
      {note && <div className={"alert " + note.tone} role="status">{note.text} {stale && <button onClick={reload}>{t("har.reload")}</button>}</div>}
      {canWrite && <button className="primary" disabled={busy || stale} onClick={save}>{t("har.save")}</button>}
    </section>
  );
}

/** Whether a field of the form shows the message of a path (the others are listed at the end, so that none is lost). */
function shown(path: string, value: unknown, schema?: Schema, at: Path = []): boolean {
  const shape = shapeOf(value, schema);
  if (shape === "array") return Array.isArray(value) && value.some((v, i) => shown(path, v, schema?.items, [...at, i]));
  if (shape === "object") return keysOf(value, schema).some((k) => shown(path, (value as Record<string, unknown> | null)?.[k], schemaOf(schema, k), [...at, k]));
  return pathText(at) === path;
}

type NodeProps = { form: Form; value: unknown; schema?: Schema; path: Path };

function Node(p: NodeProps) {
  const shape = shapeOf(p.value, p.schema);
  return shape === "object" ? <Fields {...p} /> : shape === "array" ? <Rows {...p} /> : <Scalar {...p} label={p.path.length ? String(Number(p.path[p.path.length - 1]) + 1) : ""} />;
}

/** The fields of an object: the simple ones in a grid (the ones that may stay empty, apart), and then its groups and lists. */
function Fields({ form, value, schema, path }: NodeProps) {
  const { t, lang } = useI18n();
  const all = keysOf(value, schema).map((key) => { const v = (value as Record<string, unknown> | null)?.[key]; const s = schemaOf(schema, key); return { key, v, s, shape: shapeOf(v, s) }; });
  const simple = all.filter((x) => x.shape !== "object" && x.shape !== "array");
  const optional = schema?.required ? simple.filter((x) => !schema.required!.includes(x.key)) : [];
  const grid = (items: typeof all, required = false) => <div className="harfields">{items.map((x) => <Scalar key={x.key} form={form} value={x.v} schema={x.s} path={[...path, x.key]} field={x.key} required={required} />)}</div>;
  return (
    <>
      {simple.length > optional.length && grid(simple.filter((x) => !optional.includes(x)), !!schema?.required)}
      {optional.length > 0 && <details open={optional.some((x) => pathText([...path, x.key]) in form.errors) || undefined}><summary>{t("har.optional").replace("{n}", String(optional.length))}</summary>{grid(optional)}</details>}
      {all.filter((x) => x.shape === "object" || x.shape === "array").map((x) => (
        <fieldset key={x.key}>
          <legend>{fieldName(x.key, lang).name}</legend>
          <Node form={form} value={x.v} schema={x.s} path={[...path, x.key]} />
        </fieldset>
      ))}
    </>
  );
}

const NAMES = ["name", "id", "circuit", "code", "item"];
function rowName(row: unknown, i: number): string {
  const found = NAMES.map((k) => (row as Record<string, unknown> | null)?.[k]).find((x) => typeof x === "string" && x);
  return found ? `${i + 1} · ${found}` : String(i + 1);
}

function Rows({ form, value, schema, path }: NodeProps) {
  const { t } = useI18n();
  const rows = Array.isArray(value) ? value : [];
  const remove = (i: number) => form.set(path, rows.filter((_, j) => j !== i));
  return (
    <>
      {rows.length === 0 && <small className="muted">{t("har.noRows")}</small>}
      {rows.map((row, i) => (
        <div key={i} className="harrow">
          {["object", "array"].includes(shapeOf(row, schema?.items)) && <div className="row between"><b>{rowName(row, i)}</b>{form.canWrite && <button aria-label={`${t("har.removeRow")} ${rowName(row, i)}`} onClick={() => remove(i)}>×</button>}</div>}
          <Node form={form} value={row} schema={schema?.items} path={[...path, i]} />
          {!["object", "array"].includes(shapeOf(row, schema?.items)) && form.canWrite && <button aria-label={`${t("har.removeRow")} ${i + 1}`} onClick={() => remove(i)}>×</button>}
        </div>
      ))}
      {form.canWrite && <button onClick={() => form.set(path, [...rows, blank(rows[0], schema?.items)])}>{t("har.addRow")}</button>}
    </>
  );
}

const NOTHING = "(nothing)";          // the text "" as an option: said to have no value, which is not the same as still to be filled in

/** One value. An empty one is marked: it is still to be filled in. */
function Scalar({ form, value, schema, path, field, label, required }: NodeProps & { field?: string; label?: string; required?: boolean }) {
  const { t, lang } = useI18n();
  const { name, unit } = field ? fieldName(field, lang) : { name: label ?? "", unit: "" };
  const shape = shapeOf(value, schema);
  const error = form.errors[pathText(path)];
  const empty = value === null || value === undefined;
  const offered = schema?.enum?.map(String) ?? (field ? choicesOf(form.discipline, form.module, field) : []);
  const options = offered.length && !empty && value !== "" && !offered.includes(String(value)) ? [...offered, String(value)] : offered;
  const blankable = shape === "text" && (value === "" || !schema?.enum);
  const pick = (text: string) => form.set(path, text === "" ? null : text === NOTHING ? "" : shape === "boolean" ? text === "yes" : shape === "number" ? toNumber(text) : text);
  const readOnly = !form.canWrite;
  return (
    <div className={"field" + (empty ? " tofill" : "")}>
      <label className="field">
        <span>{name}{unit && ` (${unit})`}</span>
        {shape === "boolean" || options.length > 0 ? (
          <select disabled={readOnly} value={empty ? "" : typeof value === "boolean" ? (value ? "yes" : "no") : value === "" ? NOTHING : String(value)} onChange={(e) => pick(e.target.value)}>
            <option value="">{t("har.toFill")}</option>
            {shape === "boolean" ? <><option value="yes">{t("har.yes")}</option><option value="no">{t("har.no")}</option></> : <>{blankable && <option value={NOTHING}>{t("har.noValue")}</option>}{options.map((o) => <option key={o} value={o}>{valueName(o, lang)}</option>)}</>}
          </select>
        ) : shape === "number" ? <NumberInput value={value} readOnly={readOnly} placeholder={t("har.toFill")} onText={(text) => form.set(path, toNumber(text))} />
          : <input value={empty ? "" : String(value)} readOnly={readOnly} placeholder={empty ? t("har.toFill") : t("har.noValue")} onChange={(e) => form.set(path, e.target.value === "" ? null : e.target.value)} />}
      </label>
      {required && empty && blankable && options.length === 0 && form.canWrite && <button type="button" className="linkbtn small" aria-label={`${t("har.setNoValue")}: ${name}`} onClick={() => form.set(path, "")}>{t("har.setNoValue")}</button>}
      {error && <small className="err">{error}</small>}
    </div>
  );
}

/** Keeps what is being typed ("0," on the way to 0,8) and gives the number it means. */
function NumberInput({ value, onText, ...rest }: { value: unknown; onText: (text: string) => void; readOnly: boolean; placeholder: string }) {
  const [text, setText] = useState(value === null || value === undefined ? "" : String(value));
  useEffect(() => { if (toNumber(text) !== (value ?? null)) setText(value === null || value === undefined ? "" : String(value)); }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  return <input {...rest} inputMode="decimal" value={text} onChange={(e) => { setText(e.target.value); onText(e.target.value); }} />;
}
