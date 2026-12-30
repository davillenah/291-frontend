import { useState } from "react";
import { api, errorText, JSON_HEADERS, PortfolioProject, ProjectStateId, useFmt, useI18n } from "@epc/ui";

const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10); };

/** Where the project stands: in work, issued for tender (the next step is of the client) or closed. What was sent for tender stays written when the work goes on. */
export default function ProjectState({ d, client, code, canWrite, onChange }: { d: PortfolioProject; client: string; code: string; canWrite: boolean; onChange: () => void }) {
  const { t } = useI18n();
  const fmt = useFmt();
  const last = d.last_issue;
  const [form, setForm] = useState<{ sent_on: string; revision: string; note: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const open = () => { setErr(""); setForm({ sent_on: last?.date ?? today(), revision: last?.revision ?? "", note: "" }); };
  const put = async (state: ProjectStateId, extra = {}) => {
    setBusy(true); setErr("");
    try { await api(`/projects/${client}/${code}/state`, { method: "PUT", headers: JSON_HEADERS, body: JSON.stringify({ state, ...extra }) }); setForm(null); onChange(); } catch (x) { setErr(errorText(x)); } finally { setBusy(false); }
  };
  if (!canWrite && d.state === "active" && !d.tender) return null;
  const sent = d.tender && `${fmt.date(d.tender.sent_on)}${d.tender.revision ? ` · Rev ${d.tender.revision}` : ""}${d.tender.note ? ` · ${d.tender.note}` : ""}`;
  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <div className="row between">
        <div>
          <b>{t(`u.state.${d.state === "waiting_client" ? "waiting" : d.state === "active" ? "active" : "closed"}`)}</b>
          {sent && <div className="muted small">{t("u.state.sent")}: {sent}</div>}
        </div>
        {canWrite && !form && (
          <div className="row">
            {d.state === "active" && <button disabled={busy} onClick={open}>{t("u.state.issue")}</button>}
            {d.state !== "active" && <button disabled={busy} onClick={() => put("active")}>{t("u.state.resume")}</button>}
            {d.state !== "closed" && <button disabled={busy} onClick={() => put("closed")}>{t("u.state.close")}</button>}
          </div>
        )}
      </div>
      {form && (
        <form style={{ marginTop: 10 }} onSubmit={(e) => { e.preventDefault(); void put("waiting_client", form); }}>
          {last && <p className="muted small">{t("u.state.last").replace("{rev}", last.revision).replace("{date}", fmt.date(last.date)).replace("{n}", String(last.documents))}</p>}
          <div className="fields">
            <label className="field"><span>{t("u.state.sentOn")}</span><input type="date" required max={today()} value={form.sent_on} onChange={(e) => setForm({ ...form, sent_on: e.target.value })} /></label>
            <label className="field"><span>{t("u.state.revision")}</span><input className="mono" maxLength={20} value={form.revision} onChange={(e) => setForm({ ...form, revision: e.target.value })} /></label>
            <label className="field"><span>{t("u.state.note")}</span><input maxLength={500} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></label>
          </div>
          <div className="row" style={{ marginTop: 8 }}>
            <button className="primary" disabled={busy}>{t("u.state.save")}</button>
            <button type="button" disabled={busy} onClick={() => setForm(null)}>{t("u.state.cancel")}</button>
          </div>
        </form>
      )}
      {err && <p className="err small" role="alert">{err}</p>}
    </div>
  );
}
