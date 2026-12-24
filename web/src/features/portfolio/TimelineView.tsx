import { useMemo } from "react";
import { Link } from "react-router-dom";
import { HealthBadge, PortfolioProject, useFmt, useI18n } from "@epc/ui";
import { timeline } from "./timeline";

/** Every project on the same line of time, from its start to its due date, filled up to its progress. */
export default function TimelineView({ projects, today }: { projects: PortfolioProject[]; today: string }) {
  const { t, lang } = useI18n();
  const fmt = useFmt();
  const line = useMemo(() => timeline(projects, today, lang === "es" ? "es-AR" : "en-GB"), [projects, today, lang]);
  return (
    <div className="card">
      {line.bars.length > 0 && (
        <div className="gantt">
          <div className="gmonths" aria-hidden>{line.months.map((m) => <span key={m.left} style={{ left: `${m.left}%` }}>{m.label}</span>)}</div>
          {line.bars.map(({ project: p, left, width }) => (
            <div key={p.id}>
              <div className="glabel"><Link to={`/projects/${p.id}`}><b>{p.name}</b></Link><span className="muted small">{fmt.date(p.start)} → {fmt.date(p.due)} · {p.progress}%</span><HealthBadge health={p.health} closed={p.state !== "active"} /></div>
              <div className="gtrack">
                <div className="gtoday" style={{ left: `${line.today}%` }} title={t("u.time.today")} />
                <div className={"gbar" + (p.state === "active" && p.health === "delayed" ? " crit" : "")} style={{ left: `${left}%`, width: `${width}%` }}><i style={{ width: `${p.progress}%` }} /></div>
              </div>
            </div>
          ))}
        </div>
      )}
      {line.undated.length > 0 && <p className="muted small">{t("u.time.undated")}: {line.undated.map((p, i) => <span key={p.id}>{i > 0 && ", "}<Link to={`/projects/${p.id}`}>{p.name}</Link></span>)}</p>}
    </div>
  );
}
