import { useEffect, useRef, useState } from "react";
import { Badge, JSON_HEADERS, Key, Markdown, State, api, errorText, fieldName, harnessName, moduleName, useApi, useI18n } from "@epc/ui";
import { DataPlanCard, OpenQuestions } from "./HarnessGuidance";
import { Chat, Options, useAssistant } from "./Assistant";
import HarnessPipeline from "./HarnessPipeline";
import HarnessInputs from "./HarnessInputs";
import { lastField, stoppedAt } from "./harnessForm";

interface LastRun { ok: boolean; at: string; detail: string }
interface DisciplineRow { discipline: string; state: string; modules: number; missing: number; last_run: LastRun | null }
interface FolderInView { name: string; total: number; files: { path: string; bytes: number }[] }
export interface HarnessOverview { single_folder: boolean; disciplines: DisciplineRow[]; available: string[]; in_view: FolderInView[] }
interface Missing { total: number; modules: Record<string, number>; inputs?: string[] }
interface Results { state: string; modules: { module: string; warnings: string[]; open: string[]; report: boolean; calculated: string }[]; documents: string[] }

const STATE_KEYS: Record<string, Key> = { not_calculated: "har.state.not_calculated", draft: "har.state.draft", issuable: "har.state.issuable" };

/** The disciplines of the project calculated by their harnesses: what data is missing, the calculation, its results and its documents. */
export default function Harness({ client, code, sub, onSub, canWrite }: { client: string; code: string; sub: string; onSub: (x: string) => void; canWrite: boolean }) {
  const { t, lang } = useI18n();
  const base = `/projects/${encodeURIComponent(client)}/${encodeURIComponent(code)}/harness`;
  const [rev, setRev] = useState(0);
  const view = useApi<HarnessOverview>(`${base}?r=${rev}`);
  const [adding, setAdding] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dirty = useRef(false);          // data typed and not saved: leaving it is asked first
  const assistant = useAssistant(base.replace(/\/harness$/, ""), () => { if (!dirty.current) setRev((r) => r + 1); });
  if (!view.data) return <State loading={view.loading} error={view.error} />;
  const { disciplines, available, in_view } = view.data;
  const current = disciplines.find((d) => d.discipline === sub);          // none: the conversation
  const leave = () => { if (dirty.current && !window.confirm(t("har.confirmLeave"))) return false; dirty.current = false; return true; };
  const start = async () => {
    if (!leave()) return;
    setBusy(true); setError("");
    try { await api(`${base}/disciplines`, { method: "POST", headers: JSON_HEADERS, body: JSON.stringify({ discipline: adding }) }); onSub(adding); setAdding(""); setRev((r) => r + 1); }
    catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };
  return (
    <>
      <div className="row between">
        <div className="subtabs" role="group" aria-label={t("har.disciplines")}>
          <button className={current ? "" : "on"} aria-pressed={!current} onClick={() => { if (current && leave()) onSub(""); }}>{t("as.title")}</button>
          {disciplines.map((d) => <button key={d.discipline} className={d === current ? "on" : ""} aria-pressed={d === current} onClick={() => { if (d !== current && leave()) onSub(d.discipline); }}>{harnessName(d.discipline, lang)}</button>)}
        </div>
        {canWrite && available.length > 0 && (
          <div className="row">
            <select aria-label={t("har.addDiscipline")} value={adding} onChange={(e) => setAdding(e.target.value)}>
              <option value="">{t("har.addDiscipline")}</option>
              {available.map((x) => <option key={x} value={x}>{harnessName(x, lang)}</option>)}
            </select>
            <button disabled={!adding || busy} onClick={start}>{t("har.start")}</button>
          </div>
        )}
      </div>
      {error && <div className="alert bad" role="alert">{error}</div>}
      <div className="desk">
      <div className="desk-main">
      {current ? <Discipline key={current.discipline} base={base} row={current} rev={rev} canWrite={canWrite} dirty={dirty} leave={leave} onChanged={() => setRev((r) => r + 1)} />
        : <Chat assistant={assistant} canWrite={canWrite} />}
      </div>
      <aside className="desk-side">
      <Options assistant={assistant} canWrite={canWrite} />
      {disciplines.length > 0 ? <HarnessPipeline base={base} canWrite={canWrite} outside={!!assistant.talk?.options.external} working={assistant.busy} leave={leave} onChanged={() => { if (!dirty.current) setRev((r) => r + 1); }} />
        : <div className="state">{t("har.none")}</div>}
      <OpenQuestions key={rev} base={base} />
      {in_view.some((f) => f.total > 0) && (
        <section className="card" style={{ marginTop: 14 }}>
          <h2>{t("har.files")}</h2>
          {in_view.filter((f) => f.total > 0).map((f) => (
            <details key={f.name}>
              <summary>{f.name.replace(/^\d+_/, "").replace(/_/g, " ")} ({f.total})</summary>
              <ul>{f.files.map((x) => <li key={x.path}><a href={`/api${base}/file?path=${encodeURIComponent(x.path)}`} download>{x.path.split("/").slice(1).join(" / ")}</a></li>)}</ul>
              {f.total > f.files.length && <small className="muted">{t("har.moreFiles").replace("{n}", String(f.total - f.files.length))}</small>}
            </details>
          ))}
        </section>
      )}
      </aside>
      </div>
    </>
  );
}

type Reading = { kind: "results" | "documents"; name: string };

function Discipline({ base, row, rev, canWrite, dirty, leave, onChanged }: { base: string; row: DisciplineRow; rev: number; canWrite: boolean; dirty: { current: boolean }; leave: () => boolean; onChanged: () => void }) {
  const { t, lang } = useI18n();
  const url = `${base}/${encodeURIComponent(row.discipline)}`;
  const missing = useApi<Missing>(`${url}/missing?r=${rev}`);
  const results = useApi<Results>(`${url}/results?r=${rev}`);
  const [open, setOpen] = useState("");
  const [reading, setReading] = useState<Reading | null>(null);
  const counts = missing.data?.modules ?? {};
  const modules = missing.data?.inputs ?? Object.keys(counts);
  const show = (module: string) => { if (module !== open && leave()) { setReading(null); setOpen(module); } };
  const read = (x: Reading) => { if (leave()) { setOpen(""); setReading(x); } };
  const last = row.last_run;
  const stop = last && !last.ok ? stoppedAt(last.detail, modules) : null;
  return (
    <>
      <section className="card">
        <div className="row between">
          <div className="row">
            <h2 style={{ margin: 0 }}>{harnessName(row.discipline, lang)}</h2>
            <Badge tone={row.state === "issuable" ? "ok" : row.state === "draft" ? "warn" : undefined}>{STATE_KEYS[row.state] ? t(STATE_KEYS[row.state]) : row.state}</Badge>
            {last && <span className="muted small">{t("har.lastRun")}: {new Date(last.at).toLocaleString(lang === "es" ? "es-AR" : "en-GB")}</span>}
          </div>
        </div>
        {last && !last.ok && (
          <div className="alert" role="status">
            {stop ? <>{t("har.stopped")} <b>{fieldName(lastField(stop.path), lang).name}</b> ({moduleName(stop.module, lang)}). <button onClick={() => show(stop.module)}>{t("har.fill")}</button></> : t("har.failed")}
            <details><summary>{t("har.detail")}</summary><small className="mono">{last.detail}</small></details>
          </div>
        )}
      </section>

      <div>
        {reading && <Reader key={reading.kind + reading.name} url={url} rev={rev} reading={reading} onClose={() => setReading(null)} />}
        {open && <HarnessInputs key={open} url={url} discipline={row.discipline} module={open} canWrite={canWrite} onDirty={(d) => { dirty.current = d; }} onSaved={onChanged} onClose={() => { if (leave()) setOpen(""); }} />}
      </div>
      <div className="harcols">
        <section className="card">
          <h2>{t("har.data")}</h2>
          <State loading={missing.loading && !missing.data} error={missing.error} />
          {missing.data && <p className="muted small">{missing.data.total ? t("har.left").replace("{n}", String(missing.data.total)) : t("har.complete")}</p>}
          <ul className="harlist">
            {modules.map((m) => <li key={m}><button className={"linkbtn" + (m === open ? " on" : "")} onClick={() => show(m)}>{moduleName(m, lang)}</button>{counts[m] ? <Badge tone="warn">{counts[m]}</Badge> : <Badge tone="ok">✓</Badge>}</li>)}
          </ul>
        </section>
        <section className="card">
          <h2>{t("har.results")}</h2>
          <State loading={results.loading && !results.data} error={results.error} />
          {results.data && results.data.modules.length === 0 && <p className="muted">{t("har.noResults")}</p>}
          {results.data?.modules.map((m) => (
            <div key={m.module} className="item">
              <div className="row between"><b>{moduleName(m.module, lang)}</b>{m.report && <button onClick={() => read({ kind: "results", name: m.module })}>{t("har.read")}</button>}</div>
              {m.open.length > 0 && <Notes title={t("har.open")} items={m.open} />}
              {m.warnings.length > 0 && <Notes title={t("har.warnings")} items={m.warnings} />}
            </div>
          ))}
          {results.data && results.data.documents.length > 0 && (
            <><h3>{t("har.documents")}</h3>
              <ul className="harlist">{results.data.documents.map((d) => <li key={d}><button className="linkbtn" onClick={() => read({ kind: "documents", name: d })}>{d.replace(/\.md$/, "").replace(/_/g, " ")}</button></li>)}</ul></>
          )}
        </section>
      </div>
      <DataPlanCard url={url} canWrite={canWrite} />
    </>
  );
}

function Notes({ title, items }: { title: string; items: string[] }) {
  return <details><summary>{title} ({items.length})</summary><ul>{items.map((x, i) => <li key={i}>{x}</li>)}</ul></details>;
}

/** A memo of the last run, as a page. Its figures are in the published document. */
function Reader({ url, rev, reading, onClose }: { url: string; rev: number; reading: Reading; onClose: () => void }) {
  const { t, lang } = useI18n();
  const got = useApi<{ report?: string; text?: string }>(`${url}/${reading.kind}/${encodeURIComponent(reading.name)}?r=${rev}`);
  const text = (got.data?.report ?? got.data?.text ?? "").replace(/^\s*!\[[^\]]*\]\([^)]*\).*$/gm, "");
  const top = useRef<HTMLElement>(null);
  const ready = !!got.data;
  useEffect(() => { if (ready) top.current?.scrollIntoView?.({ block: "start" }); }, [ready]);
  return (
    <section ref={top} className="card">
      <div className="row between"><h2 style={{ margin: 0 }}>{reading.kind === "results" ? moduleName(reading.name, lang) : reading.name.replace(/\.md$/, "").replace(/_/g, " ")}</h2><button onClick={onClose}>{t("har.close")}</button></div>
      <State loading={got.loading && !got.data} error={got.error} />
      {got.data && <article className="mdpaper"><Markdown text={text} /></article>}
    </section>
  );
}
