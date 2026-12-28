import { useEffect, useRef, useState } from "react";
import { JSON_HEADERS, Key, Markdown, api, errorText, harnessName, moduleName, useApi, useI18n } from "@epc/ui";

export type Option = "write" | "run" | "external";
interface Action { name: string; discipline: string; module: string }
interface Message { role: "user" | "assistant"; text: string; actions: Action[]; error: string; stopped?: boolean; at: string }
export interface Conversation { available: boolean; busy: boolean; options: Record<Option, boolean>; messages: Message[] }

const BUSY_MS = 1500, OPTIONS: Option[] = ["write", "run", "external"];

/** The conversation of the project, asked for again while the assistant works. `act` sends something and keeps what the server answers. */
export function useAssistant(base: string, onDone: () => void) {
  const [tick, setTick] = useState(0);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const talk = useApi<Conversation>(`${base}/assistant?r=${tick}`).data;
  const busy = !!talk?.busy;
  useEffect(() => { if (!busy) return; const id = setInterval(() => setTick((n) => n + 1), BUSY_MS); return () => clearInterval(id); }, [busy]);
  const was = useRef(false);
  useEffect(() => { if (was.current && !busy) onDone(); was.current = busy; }, [busy]); // eslint-disable-line react-hooks/exhaustive-deps
  const act = async (method: string, path = "", body?: unknown) => {
    setError(""); setSending(true);
    try { await api(`${base}/assistant${path}`, { method, headers: JSON_HEADERS, body: body === undefined ? undefined : JSON.stringify(body) }); return true; }
    catch (e) { setError(errorText(e)); return false; } finally { setSending(false); setTick((n) => n + 1); }
  };
  return { talk, busy, sending, error, act };
}
type Assistance = ReturnType<typeof useAssistant>;

/** What is asked in words is done with the harnesses: the messages, and the box to write in. */
export function Chat({ assistant, canWrite }: { assistant: Assistance; canWrite: boolean }) {
  const { t } = useI18n();
  const { talk, busy, sending, error, act } = assistant;
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const messages = talk?.messages ?? [];
  const last = messages[messages.length - 1];
  useEffect(() => { end.current?.scrollIntoView?.({ block: "nearest" }); }, [messages.length, last?.text, last?.actions.length]);
  if (!talk) return null;
  const send = async () => { const said = text.trim(); if (!said || busy || sending) return; if (await act("POST", "", { text: said })) setText(""); };
  return (
    <section className="chat" aria-label={t("as.title")}>
      <div className="chat-log" role="log">
        {messages.length === 0 && (
          <div className="chat-empty">
            <p className="muted">{t(talk.available ? "as.empty" : "as.unavailable")}</p>
            {talk.available && canWrite && (["as.try.state", "as.try.missing", "as.try.run"] as Key[]).map((k) => <button key={k} onClick={() => setText(t(k))}>{t(k)}</button>)}
          </div>
        )}
        {messages.map((m, i) => <Bubble key={i} m={m} working={busy && i === messages.length - 1} />)}
        <div ref={end} />
      </div>
      {error && <div className="alert bad" role="alert">{error}</div>}
      {canWrite && talk.available && (
        <form className="chat-box" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <textarea aria-label={t("as.write")} placeholder={t("as.write")} rows={2} maxLength={8000} value={text} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} />
          {busy ? <button type="button" onClick={() => act("POST", "/stop")}>{t("as.stop")}</button> : <button className="primary" disabled={!text.trim() || sending}>{t("as.send")}</button>}
        </form>
      )}
      {canWrite && messages.length > 0 && !busy && <button className="chat-new" onClick={() => { if (window.confirm(t("as.confirmNew"))) act("DELETE"); }}>{t("as.new")}</button>}
    </section>
  );
}

function Bubble({ m, working }: { m: Message; working: boolean }) {
  const { t, lang } = useI18n();
  const said = (a: Action) => [t(("as.act." + a.name) as Key), a.discipline && harnessName(a.discipline, lang), a.module && moduleName(a.module, lang)].filter(Boolean).join(" · ");
  return (
    <div className={"msg " + m.role}>
      {m.actions.length > 0 && (working ? <div className="muted small">{said(m.actions[m.actions.length - 1])}</div>
        : <details className="small"><summary className="muted">{t("as.actions").replace("{n}", String(m.actions.length))}</summary><ul>{m.actions.map((a, i) => <li key={i}>{said(a)}</li>)}</ul></details>)}
      {m.role === "user" ? <p>{m.text}</p> : <Markdown text={m.text} />}
      {working && <div className="muted small" role="status">{t("as.working")}</div>}
      {m.stopped && <div className="muted small">{t("as.stopped")}</div>}
      {m.error && <div className="alert bad small" role="alert">{t("as.failed")}<details><summary>{t("har.detail")}</summary><small className="mono">{m.error}</small></details></div>}
    </div>
  );
}

/** What the assistant may do in this project. It never has more than the actions of the harnesses. */
export function Options({ assistant, canWrite }: { assistant: Assistance; canWrite: boolean }) {
  const { t } = useI18n();
  const { talk, busy, sending, act } = assistant;
  if (!talk) return null;
  return (
    <fieldset className="card switches" disabled={!canWrite || busy || sending}>
      <legend>{t("as.options")}</legend>
      {OPTIONS.map((o) => (
        <label key={o}><input type="checkbox" role="switch" checked={talk.options[o]} onChange={(e) => act("PUT", "/options", { options: { [o]: e.target.checked } })} />{t(("as.opt." + o) as Key)}</label>
      ))}
    </fieldset>
  );
}
