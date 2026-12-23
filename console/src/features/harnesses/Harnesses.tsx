import { Badge, Key, Page, State, harnessName, useApi, useI18n } from "@epc/ui";

interface Installed { enabled: boolean; ok: boolean; missing: string[]; contracts_differ: boolean; harnesses: { id: string; discipline: string; exists: boolean; contract: string | null; profiles: string[] }[] }

const PROFILES: Record<string, Key> = { "cad-bim": "harnesses.for.cad", analysis: "harnesses.for.analysis" };          // the others are named after a discipline

/** The discipline harnesses of this installation, as their coordinator sees them. */
export default function Harnesses() {
  const { t, lang } = useI18n();
  const { data, loading, error } = useApi<Installed>("/harnesses");
  return (
    <Page title={t("nav.harnesses")} help={t("harnesses.help")}>
      <State loading={loading} error={error} />
      {data && !data.enabled && <div className="alert">{t("harnesses.off")}</div>}
      {data?.enabled && (
        <>
          {data.ok && <div className="alert ok">{t("harnesses.ok")}</div>}
          {data.missing.length > 0 && <div className="alert bad">{t("harnesses.missing")}: {data.missing.join(", ")}</div>}
          {data.contracts_differ && <div className="alert bad">{t("harnesses.contracts")}</div>}
          <div className="card scroll">
            <table>
              <thead><tr><th>{t("harnesses.discipline")}</th><th>{t("harnesses.name")}</th><th>{t("harnesses.contract")}</th><th>{t("harnesses.profiles")}</th><th>{t("harnesses.state")}</th></tr></thead>
              <tbody>
                {data.harnesses.map((h) => (
                  <tr key={h.id}>
                    <td>{harnessName(h.discipline, lang)}</td><td className="mono">{h.id}</td><td className="mono">{h.contract ?? "—"}</td><td>{h.profiles.map((x) => (PROFILES[x] ? t(PROFILES[x]) : harnessName(x, lang))).join(", ") || "—"}</td>
                    <td><Badge tone={h.exists ? "ok" : "bad"}>{t(h.exists ? "harnesses.installed" : "harnesses.notFound")}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Page>
  );
}
