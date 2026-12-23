import type { PortfolioProject } from "@epc/ui";

const DAY = 86_400_000;
const MARGIN = 14;           // days around the projects
const SHORTEST = 90;         // days: a single short project does not fill the whole width

export interface Bar { project: PortfolioProject; left: number; width: number }
export interface Timeline { bars: Bar[]; undated: PortfolioProject[]; today: number; months: { label: string; left: number }[] }

/** In UTC, so a change of hour never moves a bar. */
const day = (iso: string) => Date.parse(iso.slice(0, 10) + "T00:00:00Z");
const dated = (p: PortfolioProject) => !!p.start && !!p.due && day(p.start) <= day(p.due);

/** The projects on one line of time: every position is a percentage of the width. */
export function timeline(projects: PortfolioProject[], today: string, locale: string): Timeline {
  const placed = projects.filter(dated);
  const ends = [day(today), ...placed.flatMap((p) => [day(p.start!), day(p.due!)])];
  const from = Math.min(...ends) - MARGIN * DAY;
  const to = Math.max(Math.max(...ends) + MARGIN * DAY, from + SHORTEST * DAY);
  const at = (ms: number) => ((ms - from) / (to - from)) * 100;
  const months: Timeline["months"] = [];
  const first = new Date(from);
  const span = Math.max(1, Math.ceil((to - from) / DAY / 365));          // at most about a dozen labels, however long the range
  for (let m = first.getUTCMonth() + 1; ; m += span) {
    const start = Date.UTC(first.getUTCFullYear(), m, 1);
    if (start >= to) break;
    months.push({ label: new Date(start).toLocaleDateString(locale, { month: "short", year: "2-digit", timeZone: "UTC" }), left: at(start) });
  }
  return { bars: placed.map((project) => ({ project, left: at(day(project.start!)), width: Math.max(at(day(project.due!) + DAY) - at(day(project.start!)), 0.5) })), undated: projects.filter((p) => !dated(p)), today: at(day(today)), months };
}
