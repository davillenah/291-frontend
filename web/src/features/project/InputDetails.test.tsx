import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { I18nProvider, InputItem } from "@epc/ui";
import InputDetails from "./InputDetails";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const ITEM: InputItem = { id: "INT-0001", kind: "document", title: "Pliego", text: "", source: "", created: "2026-12-23", status: "received", attachments: [{ name: "pliego_1.pdf", size: 5 }], comments: [{ at: "2026-12-23T10:00:00", by: "a@b.c", text: "Falta el anexo" }] };

describe("what the client sent", () => {
  it("is downloaded and commented", async () => {
    const fetched = vi.fn((_url: string, _init?: RequestInit) => Promise.resolve({ ok: true, status: 201, json: () => Promise.resolve({}) }));
    vi.stubGlobal("fetch", fetched);
    const changed = vi.fn();
    render(<I18nProvider><InputDetails base="/app/projects/ACME/P-1" item={ITEM} canWrite onChanged={changed} /></I18nProvider>);
    expect(screen.getByText("pliego_1.pdf").getAttribute("href")).toBe("/api/app/projects/ACME/P-1/inputs/INT-0001/files/pliego_1.pdf");
    expect(screen.getByText("Falta el anexo")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Escribe un comentario: Pliego"), { target: { value: "Llegó" } });
    fireEvent.click(screen.getByText("Comentar"));
    await waitFor(() => expect(changed).toHaveBeenCalled());
    expect([fetched.mock.calls[0][0], fetched.mock.calls[0][1]?.body]).toEqual(["/api/app/projects/ACME/P-1/inputs/INT-0001/comments", JSON.stringify({ text: "Llegó" })]);
  });

  it("only shows the comments to who cannot write", () => {
    render(<I18nProvider><InputDetails base="/x" item={ITEM} canWrite={false} onChanged={() => undefined} /></I18nProvider>);
    expect(screen.queryByText("Comentar")).toBeNull();
    expect(screen.getByText("Falta el anexo")).toBeTruthy();
  });
});
