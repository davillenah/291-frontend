import { useState } from "react";
import { State } from "./components";
import { useApi } from "./api";
import { useI18n } from "./i18n";

export interface ComputerFolders { enabled: boolean; browse: boolean; default: string; path: string; parent: string | null; folders: { name: string; path: string }[] }
const COMPUTER = "computer";          // above the drives: a place to choose from, not a folder

/** The folder where a project is created, chosen among the ones of the computer where the platform runs. Empty: the projects folder. */
export function FolderPicker({ standard, value, onChange }: { standard: string; value: string; onChange: (path: string) => void }) {
  const { t } = useI18n();
  const [at, setAt] = useState<string | null>(null);          // the folder being looked at; null: the list is closed
  const here = useApi<ComputerFolders>(at === null ? null : `/folders?path=${encodeURIComponent(at)}`);
  const place = here.data?.path ?? "";
  return (
    <div className="folderpick">
      <div className="row"><span className="mono">{value || standard}</span>{!value && <small className="muted">{t("np.folderDefault")}</small>}</div>
      <div className="row">
        <button type="button" onClick={() => setAt(at === null ? value : null)}>{t(at === null ? "np.folderChange" : "np.folderClose")}</button>
        {value && <button type="button" onClick={() => { onChange(""); setAt(null); }}>{t("np.folderReset")}</button>}
      </div>
      {at !== null && (
        <div className="folderlist" role="group" aria-label={t("np.folderTitle")}>
          <State loading={here.loading} error={here.error} />
          {here.data && !here.loading && (
            <>
              <div className="row between">
                <span className="mono">{place === COMPUTER ? t("np.folderComputer") : place}</span>
                {place !== COMPUTER && <button type="button" className="primary" onClick={() => { onChange(place === standard ? "" : place); setAt(null); }}>{t("np.folderUse")}</button>}
              </div>
              {here.data.parent !== null && <button type="button" className="linkbtn" onClick={() => setAt(here.data!.parent!)}>↑ {t("np.folderUp")}</button>}
              <ul>{here.data.folders.map((f) => <li key={f.path}><button type="button" className="linkbtn" onClick={() => setAt(f.path)}>{f.name}</button></li>)}</ul>
              {here.data.folders.length === 0 && <small className="muted">{t("np.folderEmpty")}</small>}
            </>
          )}
          {here.error && <button type="button" onClick={() => setAt("")}>{t("np.folderReset")}</button>}
        </div>
      )}
    </div>
  );
}
