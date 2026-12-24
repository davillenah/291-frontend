import { useState } from "react";
import { Badge, JSON_HEADERS, Key, State, api, dataName, errorText, harnessName, moduleName, useApi, useI18n } from "@epc/ui";

interface Question { asking: string; request: string; status: string; harness: string; candidates: string[] }
interface Questions { questions: Question[]; pending: { id: string; title: string; body: string }[] }
interface Group { group: string; status: string; note: string }
interface DataPlan { groups: Group[]; modules: { id: string; title: string; waiting: string[] }[] }

const ANSWERS: Record<string, Key> = { answerable: "har.ask.answerable", ambiguous: "har.ask.ambiguous", unpublished: "har.ask.unpublished", "no-harness": "har.ask.noHarness" };
const STATES: [string, Key][] = [["pending", "har.plan.pending"], ["received", "har.plan.received"], ["not_applicable", "har.plan.notApplicable"]];
const discipline = (path: string) => path.split("/").pop() ?? path;          // "es/low-voltage" is the discipline in one of the languages of the project

/** What the disciplines ask of each other, and what the record of the project leaves waiting for a person. Nothing is shown when nothing is open. */
export function OpenQuestions({ base }: { base: string }) {
  const { t, lang } = useI18n();
  const { data, error } = useApi<Questions>(`${base}/questions`);
  if (error) return <div className="alert" role="status">{t("har.ask.unavailable")}</div>;
  if (!data || (data.questions.length === 0 && data.pending.length === 0)) return null;
  return (
    <section className="card" style={{ marginTop: 14 }}>
      <h2>{t("har.ask.title")}</h2>
      {data.pending.map((p) => <div key={p.id} className="item"><b>{p.title}</b>{p.body && <div className="muted">{p.body}</div>}</div>)}
      {data.questions.length > 0 && (
        <ul className="harlist">
          {data.questions.map((q, i) => (
            <li key={i}>
              <span><b>{harnessName(discipline(q.asking), lang)}</b> {t("har.ask.needs")} {dataName(q.request, lang)}{q.candidates.length > 0 && <small className="muted"> · {t("har.ask.candidates")}: {q.candidates.join(", ")}</small>}</span>
              <Badge tone={q.status === "answerable" ? "ok" : "warn"}>{ANSWERS[q.status] ? t(ANSWERS[q.status]) : q.status}</Badge>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** The data the discipline needs from the client or from the others: whether each one arrived, and which calculations can start. The values are completed in the data of each module. */
export function DataPlanCard({ url, canWrite }: { url: string; canWrite: boolean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <details className="card" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>{t("har.plan.title")}</summary>
      {open && <Plan url={url} canWrite={canWrite} />}
    </details>
  );
}

function Plan({ url, canWrite }: { url: string; canWrite: boolean }) {
  const { t, lang } = useI18n();
  const got = useApi<DataPlan>(`${url}/plan`);
  const [saved, setSaved] = useState<DataPlan | null>(null);
  const [error, setError] = useState("");
  const plan = saved ?? got.data;
  if (!plan) return <State loading={got.loading} error={got.error} />;
  if (plan.groups.length === 0) return <p className="muted">{t("har.plan.none")}</p>;
  const save = async (g: Group, change: Partial<Group>) => {
    const { status, note } = { ...g, ...change };
    setError("");
    try { setSaved(await api<DataPlan>(`${url}/plan/${encodeURIComponent(g.group)}`, { method: "PUT", headers: JSON_HEADERS, body: JSON.stringify({ status, note }) })); }
    catch (e) { setError(errorText(e)); }
  };
  return (
    <>
      <p className="muted small">{t("har.plan.help")}</p>
      {error && <div className="alert bad" role="alert">{error}</div>}
      <div className="harcols">
        <div>
          <h3>{t("har.plan.data")}</h3>
          <ul className="harlist">
            {plan.groups.map((g) => (
              <li key={g.group}>
                <span>{dataName(g.group, lang)}</span>
                <span className="row">
                  <input key={g.note} aria-label={`${t("har.plan.note")}: ${dataName(g.group, lang)}`} placeholder={t("har.plan.note")} maxLength={300} readOnly={!canWrite} defaultValue={g.note} onBlur={(e) => { if (e.target.value.trim() !== g.note) save(g, { note: e.target.value }); }} />
                  <select aria-label={`${t("har.plan.status")}: ${dataName(g.group, lang)}`} value={g.status} disabled={!canWrite} onChange={(e) => save(g, { status: e.target.value })}>
                    {STATES.map(([id, key]) => <option key={id} value={id}>{t(key)}</option>)}
                  </select>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>{t("har.plan.modules")}</h3>
          <ul className="harlist">
            {plan.modules.map((m) => <li key={m.id} title={m.waiting.map((g) => dataName(g, lang)).join(", ")}><span>{moduleName(m.id, lang)}</span><Badge tone={m.waiting.length ? "warn" : "ok"}>{m.waiting.length ? t("har.plan.waiting").replace("{n}", String(m.waiting.length)) : t("har.plan.ready")}</Badge></li>)}
          </ul>
        </div>
      </div>
    </>
  );
}
