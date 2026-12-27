import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@epc/ui";
import Harness from "./Harness";
import type { Conversation } from "./Assistant";
import type { Pipeline } from "./HarnessPipeline";

const SCHEMA = { type: "object", required: ["boards", "main_simultaneity"], properties: { main_simultaneity: { type: "number" }, boards: { type: "array", items: { type: "object", required: ["id"], properties: { id: { type: "string" }, note: { type: "string" } } } } } };
let asked: unknown, pipe: Pipeline, results: unknown, refuse: boolean, talk: Conversation;
const ROW = { language: "es", discipline: "low-voltage", run: "", publish: "", document_state: "", open: 0, written: [], kept: [], detail: "" };
let last: unknown, state: string, put: { status: number; body: unknown };
const sent: { method: string; url: string; body: any }[] = [];

const reply = (body: unknown, status = 200) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });
beforeEach(() => {
  sent.length = 0;
  refuse = false;
  talk = { available: true, busy: false, options: { write: true, run: true, external: false }, messages: [] };
  pipe = { state: "never-run", error: "", finished: "", disciplines: [], findings: [], missing_links: [] };
  results = { current: false, checking: false, error: "", disciplines: [{ language: "es", discipline: "low-voltage", state: "stale", changed: [] }, { language: "es", discipline: "hvac", state: "never-run", changed: [] }] };
  asked = { questions: [], pending: [] };
  last = { ok: false, at: "2026-12-23T10:00:00", detail: "load-schedule.main_simultaneity: expected a number, got None" };
  state = "not_calculated";
  put = { status: 200, body: { version: "v2", data: { boards: [{ id: "TG", note: null }], main_simultaneity: 0.8 }, missing: [], schema: SCHEMA } };
  vi.stubGlobal("fetch", vi.fn((url: string, init?: RequestInit) => {
    if (init?.method) sent.push({ method: init.method, url, body: init.body ? JSON.parse(String(init.body)) : null });
    if (url.endsWith("/questions")) return reply(asked);
    if (url.includes("/plan")) return reply({ groups: [{ group: "loads.circuits", status: init?.method === "PUT" ? "received" : "pending", note: "" }], modules: [{ id: "voltage-drop", title: "", waiting: init?.method === "PUT" ? [] : ["loads.circuits"] }] });
    if (init?.method === "PUT") return reply(put.body, put.status);
    if (init?.method === "POST") return refuse ? reply({ detail: { errors: { pipeline: "it is running now" } } }, 409) : reply({ ok: true });
    if (url.includes("/assistant")) return reply(talk);
    if (url.includes("/pipeline")) return pipe ? reply(pipe) : reply({ detail: "failed" }, 500);
    if (url.includes("/status")) return reply(results);
    if (url.includes("/missing")) return reply({ total: 1, modules: { "load-schedule": 1 }, inputs: ["design-basis", "load-schedule"] });
    if (url.includes("/results/")) return reply({ module: "load-schedule", results: {}, report: "# Memoria de cargas\n\n![Plano](assets/a.svg)" });
    if (url.includes("/results")) return reply({ state, modules: state === "not_calculated" ? [] : [{ module: "load-schedule", warnings: ["Aviso uno"], open: [], report: true, calculated: "" }], documents: [] });
    if (url.includes("/inputs/")) return reply({ version: "v1", data: { boards: [{ id: "TG", note: null }], main_simultaneity: null }, missing: ["main_simultaneity"], schema: SCHEMA });
    return reply({ single_folder: true, disciplines: [{ discipline: "low-voltage", state, modules: 27, missing: 1, last_run: last }], available: ["hvac"], in_view: [{ name: "02_Editables", total: 1, files: [{ path: "02_Editables/01_Memorias/A.docx", bytes: 3 }] }] });
  }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });
const show = (canWrite = true, sub = "low-voltage") => render(<I18nProvider><Harness client="ACME" code="P-1" sub={sub} onSub={() => undefined} canWrite={canWrite} /></I18nProvider>);

describe("the calculations of a project", () => {
  it("says in words what stopped the calculation, and takes to that value to complete it", async () => {
    show();
    fireEvent.click(await screen.findByText("Ir a ese dato"));
    const field = await screen.findByLabelText("Simultaneidad general");
    fireEvent.change(field, { target: { value: "0," } });
    expect((field as HTMLInputElement).value).toBe("0,");
    fireEvent.change(field, { target: { value: "0,8" } });
    fireEvent.click(screen.getByText("Guardar datos"));
    expect(await screen.findByText("Datos guardados.")).toBeTruthy();
    expect(sent[0]).toEqual({ method: "PUT", url: "/api/projects/ACME/P-1/harness/low-voltage/inputs/load-schedule", body: { version: "v1", data: { boards: [{ id: "TG", note: null }], main_simultaneity: 0.8 } } });
  });

  it("tells apart what has no value from what is still to be filled in", async () => {
    put = { ...put, status: 422, body: { detail: { errors: { "boards[0].id": "too short" } } } };
    show();
    fireEvent.click(await screen.findByText("Cuadro de cargas"));
    await screen.findByLabelText("Simultaneidad general");
    fireEvent.click(screen.getByText("Agregar"));
    fireEvent.click(screen.getByLabelText("Dejar sin valor: Identificación"));
    fireEvent.click(screen.getByText("Guardar datos"));
    expect(await screen.findByText("too short")).toBeTruthy();                    // beside its field
    expect(sent[0].body.data.boards).toEqual([{ id: "TG", note: null }, { id: "", note: null }]);
  });

  it("does not send what is not a number", async () => {
    show();
    fireEvent.click(await screen.findByText("Cuadro de cargas"));
    fireEvent.change(await screen.findByLabelText("Simultaneidad general"), { target: { value: "mucho" } });
    fireEvent.click(screen.getByText("Guardar datos"));
    expect(screen.getByText("Escribe un número.")).toBeTruthy();
    expect(sent).toEqual([]);
  });

  it("does not overwrite what someone else changed: it says so and offers to load it again", async () => {
    put = { status: 409, body: { detail: { errors: { version: "these inputs changed" } } } };
    show();
    fireEvent.click(await screen.findByText("Cuadro de cargas"));
    fireEvent.change(await screen.findByLabelText("Simultaneidad general"), { target: { value: "1" } });
    fireEvent.click(screen.getByText("Guardar datos"));
    expect(await screen.findByText(/otra persona cambió estos datos/)).toBeTruthy();
    fireEvent.click(screen.getByText("Volver a cargar"));
    await waitFor(() => expect((screen.getByLabelText("Simultaneidad general") as HTMLInputElement).value).toBe(""));
  });

  it("asks before leaving data that were not saved", async () => {
    const ask = vi.fn(() => false);
    vi.stubGlobal("confirm", ask);
    show();
    fireEvent.click(await screen.findByText("Cuadro de cargas"));
    fireEvent.change(await screen.findByLabelText("Simultaneidad general"), { target: { value: "1" } });
    fireEvent.click(screen.getByText("Bases de diseño"));
    fireEvent.click(screen.getByText("Calcular y entregar todo"));
    expect(ask).toHaveBeenCalledTimes(2);
    expect((screen.getByLabelText("Simultaneidad general") as HTMLInputElement).value).toBe("1");
    expect(sent).toEqual([]);
  });

  it("calculates without asking outside services unless it is allowed", async () => {
    show();
    fireEvent.click(await screen.findByText("Calcular y entregar todo"));
    await waitFor(() => expect(sent[0]?.body).toEqual({ offline: true }));
  });

  it("shows the results and the memo", async () => {
    state = "issuable"; last = { ok: true, at: "2026-12-23T10:00:00", detail: "" };
    show();
    expect(await screen.findByText("Listo para emitir")).toBeTruthy();
    expect(await screen.findByText("Aviso uno")).toBeTruthy();
    fireEvent.click(screen.getByText("Ver memoria"));
    expect(await screen.findByText("Memoria de cargas")).toBeTruthy();
    expect(screen.queryByText(/assets/)).toBeNull();
    expect(screen.getByText("01_Memorias / A.docx").getAttribute("href")).toBe("/api/projects/ACME/P-1/harness/file?path=02_Editables%2F01_Memorias%2FA.docx");
  });

  it("keeps the state of the results of every discipline without being asked", async () => {
    show();
    expect(await screen.findByText("Hay resultados desactualizados")).toBeTruthy();
    expect(screen.getByText("Desactualizado")).toBeTruthy();
    expect(screen.getByRole("cell", { name: "Climatización" })).toBeTruthy();
  });

  it("shows each discipline as it is delivered, and what was left as a person changed it", async () => {
    pipe = { ...pipe, state: "running", current: { discipline: "hvac", action: "run" }, disciplines: [{ ...ROW, run: "done", publish: "done", document_state: "draft", open: 3, kept: ["02_Editables/B.docx"] }, { ...ROW, discipline: "hvac" }] };
    show();
    expect(await screen.findByText(/1 \/ 2 · Calculando Climatización/)).toBeTruthy();
    expect(screen.getAllByText("Borrador").length).toBeGreaterThan(0);
    expect(screen.getByText(/Asuntos abiertos: 3/)).toBeTruthy();
    expect(screen.getByText(/B\.docx/)).toBeTruthy();
    expect((screen.getAllByText("Calculando…").find((x) => x.tagName === "BUTTON") as HTMLButtonElement).disabled).toBe(true);
  });

  it("says why it could not start or where it stopped", async () => {
    pipe = { ...pipe, state: "refused", error: "documents held open", finished: "2026-12-27T10:00:00", disciplines: [{ ...ROW, run: "failed", detail: "error: a value is missing" }] };
    show();
    expect(await screen.findByText(/No se pudo empezar/)).toBeTruthy();
    expect(screen.getByText("documents held open")).toBeTruthy();
    expect(screen.getByText("a value is missing")).toBeTruthy();
    refuse = true;
    fireEvent.click(screen.getByText("Calcular y entregar todo"));
    expect(await screen.findByRole("alert")).toBeTruthy();
  });

  it("does not hide that the state of the calculation cannot be read", async () => {
    refuse = true;
    pipe = null as unknown as Pipeline;
    show();
    expect(await screen.findByRole("alert")).toBeTruthy();
  });

  it("connects a discipline to the one that needs its data", async () => {
    pipe = { ...pipe, state: "done", finished: "2026-12-27T10:00:00", missing_links: [{ from: "hvac", to: "low-voltage", profile: "electrical", names: [], loop: false }] };
    show();
    fireEvent.click(await screen.findByText("Conectar"));
    await waitFor(() => expect(sent[0]).toEqual({ method: "POST", url: "/api/projects/ACME/P-1/harness/links", body: { source: "hvac", target: "low-voltage", profile: "electrical" } }));
  });

  it("sends to the assistant what is asked in words, and shows what it did", async () => {
    talk.messages = [{ role: "user", text: "Agrega climatización", actions: [], error: "", at: "" }, { role: "assistant", text: "Listo, **agregada**.", actions: [{ name: "start_discipline", discipline: "hvac", module: "" }], error: "", at: "" }];
    show(true, "");
    expect(await screen.findByText("agregada")).toBeTruthy();
    expect(screen.getByText("Agregó una disciplina · Climatización")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Escribe tu pedido"), { target: { value: "Calcula todo" } });
    fireEvent.click(screen.getByText("Enviar"));
    await waitFor(() => expect(sent[0]).toEqual({ method: "POST", url: "/api/projects/ACME/P-1/assistant", body: { text: "Calcula todo" } }));
  });

  it("turns on and off what the assistant may do, and the calculation follows it", async () => {
    talk.options.external = true;
    show(true, "");
    fireEvent.click(await screen.findByRole("switch", { name: "Cambiar datos" }));
    await waitFor(() => expect(sent[0]).toEqual({ method: "PUT", url: "/api/projects/ACME/P-1/assistant/options", body: { options: { write: false } } }));
    fireEvent.click(await screen.findByText("Calcular y entregar todo"));
    await waitFor(() => expect(sent[1]?.body).toEqual({ offline: false }));
  });

  it("says when the computer has no assistant, and can stop one that is working", async () => {
    talk.available = false;
    show(true, "");
    expect(await screen.findByText(/necesita Claude Code/)).toBeTruthy();
    expect(screen.queryByText("Enviar")).toBeNull();
    cleanup();
    talk = { ...talk, available: true, busy: true, messages: [{ role: "assistant", text: "", actions: [], error: "", at: "" }] };
    show(true, "");
    fireEvent.click(await screen.findByText("Detener"));
    await waitFor(() => expect(sent.some((x) => x.url.endsWith("/assistant/stop"))).toBe(true));
  });

  it("only reads when the person cannot write", async () => {
    show(false);
    fireEvent.click(await screen.findByText("Cuadro de cargas"));
    expect((await screen.findByLabelText("Simultaneidad general") as HTMLInputElement).readOnly).toBe(true);
    for (const gone of ["Calcular y entregar todo", "Guardar datos", "Agregar", "Iniciar"]) expect(screen.queryByText(gone)).toBeNull();
  });

  it("marks the data that arrived, and says which calculations have everything", async () => {
    show();
    const card = await screen.findByText("Datos que hay que recibir");
    const box = card.closest("details") as HTMLDetailsElement;
    box.open = true;
    fireEvent(box, new Event("toggle"));
    fireEvent.change(await screen.findByLabelText("Estado: Cargas por circuito"), { target: { value: "received" } });
    expect(await screen.findByText("Con todos sus datos")).toBeTruthy();
    expect(sent[0]).toEqual({ method: "PUT", url: "/api/projects/ACME/P-1/harness/low-voltage/plan/loads.circuits", body: { status: "received", note: "" } });
  });

  it("names what one discipline asks of the others, and what waits for a person", async () => {
    asked = { questions: [{ asking: "es/hvac", request: "loads.boards", status: "no-harness", harness: "", candidates: [] }], pending: [{ id: "P-001", title: "Confirmar la tarifa", body: "" }] };
    show();
    expect(await screen.findByText("Confirmar la tarifa")).toBeTruthy();
    expect(screen.getByText("Nadie la responde")).toBeTruthy();
  });
});
