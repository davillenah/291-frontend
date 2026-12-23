import { useState } from "react";
import { InputItem, JSON_HEADERS, api, errorText, useI18n } from "@epc/ui";

/** The attachments of something the client sent, to download, and the comments on it. */
export default function InputDetails({ base, item, canWrite, onChanged }: { base: string; item: InputItem; canWrite: boolean; onChanged: () => void }) {
  const { t, lang } = useI18n();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const comments = item.comments ?? [];
  const url = `${base}/inputs/${encodeURIComponent(item.id)}`;
  const send = async () => {
    setBusy(true); setError("");
    try { await api(`${url}/comments`, { method: "POST", headers: JSON_HEADERS, body: JSON.stringify({ text }) }); setText(""); onChanged(); }
    catch (e) { setError(errorText(e)); } finally { setBusy(false); }
  };
  return (
    <>
      {item.attachments.length > 0 && <div className="muted small">{t("u.i.attachments")}: {item.attachments.map((a, i) => <span key={a.name}>{i > 0 && ", "}<a href={`/api${url}/files/${encodeURIComponent(a.name)}`} download>{a.name}</a></span>)}</div>}
      {(canWrite || comments.length > 0) && (
        <details>
          <summary className="small">{t("u.i.comments")} ({comments.length})</summary>
          {comments.map((c, i) => <div key={i} style={{ margin: "6px 0" }}><div className="muted small">{[c.by, new Date(c.at).toLocaleString(lang === "es" ? "es-AR" : "en-GB")].filter(Boolean).join(" · ")}</div><div style={{ whiteSpace: "pre-wrap" }}>{c.text}</div></div>)}
          {error && <div className="alert bad" role="alert">{error}</div>}
          {canWrite && <div className="row"><input style={{ flex: 1, minWidth: 0 }} value={text} maxLength={2000} aria-label={`${t("u.i.comment")}: ${item.title}`} placeholder={t("u.i.comment")} onChange={(e) => setText(e.target.value)} /><button disabled={busy || !text.trim()} onClick={send}>{t("u.i.addComment")}</button></div>}
        </details>
      )}
    </>
  );
}
