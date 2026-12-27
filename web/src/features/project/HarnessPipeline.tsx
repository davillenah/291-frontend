import { useEffect, useRef, useState } from "react";
import { Badge, JSON_HEADERS, Key, api, errorText, harnessName, useApi, useI18n } from "@epc/ui";

interface Row { language: string; discipline: string; run: string; publish: string; document_state: string; open: number; written: string[]; kept: string[]; detail: string }
interface Link { from: string; to: string; profile: string; names: string[]; loop: boolean }
export interface Pipeline { state: string; error: string; started?: string; finished: string; current?: { discipline: string; action: string } | null; disciplines: Row[]; findings: { check: string; path: string; detail: string }[]; missing_links: Link[] }
interface Status { current: boolean; checking: boolean; error: string; disciplines: { language: string; discipline: string; state: string; changed: string[] }[] }

const RUNNING_MS = 2000, IDLE_MS = 15000;
const RESULT: Record<string, [Key, "ok" | "warn" | "bad" | undefined]> = {
  current: ["har.st.current", "ok"], stale: ["har.st.stale", "warn"], "never-run": ["har.st.never", undefined], "harness-updated": ["har.st.updated", "warn"], unreadable: ["har.st.unreadable", "bad"],
};
const ENDED: Record<string, [Key, "ok" | "bad" | ""]> = { done: ["har.pipe.done", "ok"], failed: ["har.pipe.failed", "bad"], interrupted: ["har.pipe.interrupted", ""], stopped: ["har.pipe.stopped", "bad"], refused: ["har.pipe.refused", "bad"] };
const fileName = (path: string) => path.split(/[\\/]/).pop() ?? path;

/** The whole project at once: every discipline is calculated, sources first, and its documents are delivered as it ends. The state of the results is kept up to date by itself. */
export default function HarnessPipeline({ base, canWrite, outside, working, leave, onChanged }: { base: string; canWrite: boolean; outside: boolean; working: boolean; leave: () => boolean; onChanged: () => void }) {
  const { t, lang } = useI18n();
  const [tick, setTick] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const asked = useApi<Pipeline>(`${base}/pipeline?r=${tick}`);
  const pipe = asked.data;
  const status = useApi<Status>(`${base}/status?r=${tick}`).data;
  const running = pipe?.state === "running";
  const quick = running || busy || working || !!status?.checking;
  useEffect(() => {
    const id = setInterval(() => { if (!document.hidden) setTick((n) => n + 1); }, quick ? RUNNING_MS : IDLE_MS);
    return () => clearInterval(id);
  }, [quick]);
  // what a discipline delivered is shown as soon as it is there
  const mark = pipe ? `${pipe.state}/${pipe.finished}/${pipe.disciplines.filter((r) => r.publish || r.detail).length}` : "";
  const seen = useRef("");
  useEffect(() => { if (mark && seen.current && seen.current !== mark) onChanged(); if (mark) seen.current = mark; }, [mark]); // eslint-disable-line react-hooks/exhaustive-deps
  const post = async (path: string, body: unknown) => {
    setBusy(true); setError("");
    try { await api(`${base}/${path}`, { method: "POST", headers: JSON_HEADERS, body: JSON.stringify(body) }); } catch (e) { setError(errorText(e)); } finally { setBusy(false); setTick((n) => n + 1); }
  };
  if (!pipe) return asked.error ? <div className="alert bad" role="alert">{errorText(asked.error)}</div> : null;
  const results = new Map(status?.disciplines.map((x) => [`${x.language}/${x.discipline}`, x.state]) ?? []);
  const known = new Map(pipe.disciplines.map((r) => [`${r.language}/${r.discipline}`, r]));
  const rows = [...new Set([...known.keys(), ...results.keys()])];
  const several = new Set(rows.map((k) => k.split("/")[0])).size > 1;
  const finished = pipe.disciplines.filter((r) => r.publish || r.run === "failed" || r.run === "skipped").length;
  const ended = ENDED[pipe.state];
  return (
    <section className="card" aria-label={t("har.pipe.title")}>
      <div className="row between">
        <div className="row">
          <h2 style={{ margin: 0 }}>{t("har.pipe.title")}</h2>
          {status && !running && <Badge tone={status.checking ? undefined : status.current ? "ok" : "warn"}>{t(status.checking ? "har.pipe.checking" : status.current ? "har.pipe.upToDate" : "har.pipe.outOfDate")}</Badge>}
          {pipe.finished && !running && <span className="muted small">{t("har.lastRun")}: {new Date(pipe.finished).toLocaleString(lang === "es" ? "es-AR" : "en-GB")}</span>}
        </div>
        {canWrite && <button className="primary" disabled={running || busy} onClick={() => { if (leave()) post("pipeline", { offline: !outside }); }}>{t(running ? "har.running" : "har.pipe.run")}</button>}
      </div>
      <p className="muted small">{t("har.pipe.help")}</p>
      {error && <div className="alert bad" role="alert">{error}</div>}
      {running && (
        <div role="status">
          <progress style={{ width: "100%" }} max={pipe.disciplines.length || 1} value={pipe.disciplines.length ? finished : undefined} aria-label={t("har.pipe.title")} />
          <span className="small">{finished} / {pipe.disciplines.length || "…"}{pipe.current?.discipline && ` · ${t(pipe.current.action === "publish" ? "har.pipe.delivering" : "har.pipe.calculating")} ${harnessName(pipe.current.discipline, lang)}`}{pipe.current && !pipe.current.discipline && ` · ${t("har.pipe.reviewing")}`}</span>
        </div>
      )}
      {!running && ended && (
        <div className={"alert " + ended[1]} role="status">{t(ended[0])}{pipe.error && <details><summary>{t("har.detail")}</summary><small className="mono">{pipe.error}</small></details>}</div>
      )}
      {rows.length > 0 && (
        <div className="scroll">
          <table>
            <thead><tr><th>{t("har.pipe.discipline")}</th><th>{t("har.results")}</th><th>{t("har.pipe.documents")}</th></tr></thead>
            <tbody>
              {rows.map((k) => {
                const r = known.get(k), state = RESULT[results.get(k) ?? ""], here = running && pipe.current?.discipline === k.split("/")[1];
                return (
                  <tr key={k}>
                    <td>{harnessName(k.split("/")[1], lang)}{several && <small className="muted"> · {k.split("/")[0]}</small>}</td>
                    <td>{here ? <Badge tone="accent">{t("har.running")}</Badge> : r?.run === "failed" ? <Badge tone="bad">{t("har.pipe.stoppedHere")}</Badge> : r?.run === "skipped" ? <Badge tone="warn">{t("har.pipe.skipped")}</Badge>
                      : running && !r?.run ? <Badge>{t("har.pipe.waiting")}</Badge> : running ? <Badge tone="ok">{t("har.st.current")}</Badge> : state ? <Badge tone={state[1]}>{t(state[0])}</Badge> : "—"}</td>
                    <td><Documents row={r} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {pipe.findings.length > 0 && <details><summary>{t("har.pipe.findings")} ({pipe.findings.length})</summary><ul>{pipe.findings.map((f, i) => <li key={i}>{f.path ? fileName(f.path) : harnessName(f.check, lang)}: {f.detail}</li>)}</ul></details>}
      {pipe.missing_links.length > 0 && (
        <details open>
          <summary>{t("har.pipe.links")} ({pipe.missing_links.length})</summary>
          <p className="muted small">{t("har.pipe.linksHelp")}</p>
          <ul className="harlist">
            {pipe.missing_links.map((k) => (
              <li key={`${k.from}/${k.to}/${k.profile}`}>
                <span><b>{harnessName(k.from, lang)}</b> → <b>{harnessName(k.to, lang)}</b>{k.loop && <small className="muted"> · {t("har.pipe.loop")}</small>}</span>
                {canWrite && <button disabled={running || busy} onClick={() => post("links", { source: k.from, target: k.to, profile: k.profile })}>{t("har.pipe.connect")}</button>}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

/** What the last run delivered of a discipline: whether it is still a draft, and what was not touched because a person changed it. */
function Documents({ row }: { row?: Row }) {
  const { t } = useI18n();
  if (!row?.publish) return <>{row?.detail ? <details className="small"><summary>{t("har.detail")}</summary><small className="muted">{row.detail.replace(/^error: /, "")}</small></details> : "—"}</>;
  return (
    <>
      {row.document_state && <Badge tone={row.document_state === "draft" ? "warn" : "ok"}>{t(row.document_state === "draft" ? "har.pipe.draft" : "har.pipe.issuable")}</Badge>}
      {row.document_state === "draft" && row.open > 0 && <small className="muted"> {t("har.pipe.open").replace("{n}", String(row.open))}</small>}
      {row.kept.length > 0 && <div className="small">{t("har.kept")}: {row.kept.map(fileName).join(", ")}</div>}
      {row.publish === "failed" && row.detail && <div className="small err">{row.detail}</div>}
    </>
  );
}
