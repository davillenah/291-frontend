import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HealthBadge, I18nProvider, PortfolioProject } from "@epc/ui";
import ProjectState from "./ProjectState";

const PROJECT = { id: "ACME/P-1", name: "Planta", client: "ACME", code: "P-1", disciplines: [], state: "active", phase: "IB", progress: 0, health: "delayed", manager: "", location: "",
  deliverables: { total: 0, delivered: 0, overdue: 0 }, inputs: { total: 0, open: 0 }, last_issue: { revision: "1", date: "2026-02-01", documents: 3 } } as PortfolioProject;
let sent: { url: string; body: unknown }[] = [];
let status = 200;
const changed = vi.fn();
beforeEach(() => {
  sent = []; status = 200; changed.mockClear();
  vi.stubGlobal("fetch", vi.fn((url: string, init: RequestInit) => {
    sent.push({ url, body: JSON.parse(String(init.body)) });
    return Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(status < 400 ? {} : { detail: "the date of the emission cannot be in the future" }) });
  }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const show = (over: Partial<PortfolioProject> = {}, canWrite = true) => render(<I18nProvider><ProjectState d={{ ...PROJECT, ...over }} client="ACME" code="P-1" canWrite={canWrite} onChange={changed} /></I18nProvider>);

describe("The state of a project", () => {
  it("is issued for tender with the last revision of the harnesses proposed", async () => {
    show();
    fireEvent.click(screen.getByText("Emitido para licitar…"));
    expect(screen.getByText(/El harness emitió la revisión 1 .*\(3 documentos\)/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Qué se envió"), { target: { value: "Pliego" } });
    fireEvent.click(screen.getByText("Guardar"));
    await waitFor(() => expect(changed).toHaveBeenCalledTimes(1));
    expect(sent).toEqual([{ url: "/api/projects/ACME/P-1/state", body: { state: "waiting_client", sent_on: "2026-02-01", revision: "1", note: "Pliego" } }]);
  });

  it("goes back to work and keeps what was sent in view", async () => {
    show({ state: "waiting_client", tender: { sent_on: "2026-02-01", revision: "1", note: "Pliego" } });
    expect(screen.getByText("Emitido para licitar, en espera del cliente")).toBeTruthy();
    expect(screen.getByText(/Rev 1 · Pliego/)).toBeTruthy();
    fireEvent.click(screen.getByText("Volver a en curso"));
    await waitFor(() => expect(sent.map((x) => x.body)).toEqual([{ state: "active" }]));
  });

  it("tells why the server refused it and does not lose what was written", async () => {
    status = 422;
    show();
    fireEvent.click(screen.getByText("Emitido para licitar…"));
    fireEvent.click(screen.getByText("Guardar"));
    expect((await screen.findByRole("alert")).textContent).toContain("cannot be in the future");
    expect(screen.getByLabelText("Revisión")).toBeTruthy();
    expect(changed).not.toHaveBeenCalled();
  });

  it("offers nothing to who only reads", () => {
    show({ state: "waiting_client" }, false);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    cleanup();
    expect(show({}, false).container.textContent).toBe("");
  });

  it("never shows a project that waits as late or closed", () => {
    render(<I18nProvider><HealthBadge health="delayed" state="waiting_client" /></I18nProvider>);
    expect(screen.getByText("Espera del cliente")).toBeTruthy();
    expect(screen.queryByText("Atrasado")).toBeNull();
  });
});
