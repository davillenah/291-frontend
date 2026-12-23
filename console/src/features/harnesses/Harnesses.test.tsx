import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@epc/ui";
import Harnesses from "./Harnesses";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const show = (body: unknown) => {
  vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) })));
  render(<I18nProvider><Harnesses /></I18nProvider>);
};

describe("the harnesses of the installation", () => {
  it("lists them by discipline and names the ones that are not there", async () => {
    show({ enabled: true, ok: false, missing: ["291-hvac-module"], contracts_differ: false, harnesses: [{ id: "291-hvac-module", discipline: "hvac", exists: false, contract: null, profiles: [] }] });
    expect(await screen.findByText("Climatización")).toBeTruthy();
    expect(screen.getByText("No se encontraron: 291-hvac-module")).toBeTruthy();
    expect(screen.getByText("No encontrado")).toBeTruthy();
  });

  it("says when the platform works without them", async () => {
    show({ enabled: false, ok: false, missing: [], contracts_differ: false, harnesses: [] });
    expect(await screen.findByText(/trabaja sin harness/)).toBeTruthy();
  });
});
