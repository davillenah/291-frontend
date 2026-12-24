import { describe, expect, it } from "vitest";
import type { PortfolioProject } from "@epc/ui";
import { timeline } from "./timeline";

const project = (id: string, start?: string, due?: string) => ({ id, name: id, start, due }) as PortfolioProject;

describe("the projects on one line of time", () => {
  it("places each one between its dates, and keeps apart those without them", () => {
    const got = timeline([project("a", "2026-01-15", "2026-03-15"), project("b", "2026-03-15", "2026-05-15"), project("c", "2026-01-01"), project("d", "2026-05-01", "2026-04-01")], "2026-02-01", "es-AR");
    expect(got.undated.map((p) => p.id)).toEqual(["c", "d"]);
    const [a, b] = got.bars;
    expect(a.left).toBeGreaterThan(0);
    expect(b.left).toBeLessThan(a.left + a.width);          // they share a day
    expect(b.left + b.width).toBeLessThanOrEqual(100);
    expect(got.today).toBeGreaterThan(a.left);
  });

  it("does not crowd the months of a long range", () => {
    expect(timeline([project("a", "2020-01-01", "2030-01-01")], "2026-02-01", "es-AR").months.length).toBeLessThanOrEqual(13);
    expect(timeline([], "2026-02-01", "es-AR").months.length).toBeGreaterThan(0);
  });
});
