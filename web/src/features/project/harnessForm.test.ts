import { describe, expect, it } from "vitest";
import { choicesOf, fieldName, moduleName } from "@epc/ui";
import { blank, keysOf, lastField, notNumbers, pathText, setAt, shapeOf, stoppedAt, toNumber } from "./harnessForm";

const SCHEMA = { type: "object", required: ["boards"], properties: { boards: { type: "array", items: { type: "object", required: ["id", "circuits"], properties: { id: { type: "string" }, note: { type: "string" }, circuits: { type: "array", items: { type: "object", properties: { power_w: { type: "number" } } } } } } } } };

describe("the inputs of a harness as a form", () => {
  it("names a place as the API does, and changes only that place", () => {
    const data = { boards: [{ id: "T1", simultaneity: null }], other: { a: 1 } };
    expect(pathText(["boards", 0, "simultaneity"])).toBe("boards[0].simultaneity");
    const next = setAt(data, ["boards", 0, "simultaneity"], 0.8) as typeof data;
    expect(next.boards[0]).toEqual({ id: "T1", simultaneity: 0.8 });
    expect(data.boards[0].simultaneity).toBeNull();
    expect(next.other).toBe(data.other);
    expect(setAt({ a: null }, ["a", "b"], 1)).toEqual({ a: { b: 1 } });
  });
  it("reads a number with a comma or a point, and keeps what is not one", () => {
    expect([toNumber("0,8"), toNumber("12.5"), toNumber(" "), toNumber("0,"), toNumber("1.500,5")]).toEqual([0.8, 12.5, null, "0,", "1.500,5"]);
    expect(notNumbers({ boards: [{ circuits: [{ power_w: "a lot" }, { power_w: null }] }] }, SCHEMA)).toEqual(["boards[0].circuits[0].power_w"]);
  });
  it("a new row asks for the same as the others, with nothing filled in", () => {
    expect(blank({ id: "T1", note: "x", circuits: [{ power_w: 3 }] }, SCHEMA.properties.boards.items)).toEqual({ id: null, note: null, circuits: [] });
    expect(blank(undefined, SCHEMA.properties.boards.items)).toEqual({ id: null, circuits: [] });
  });
  it("takes the shape from the schema, or from the value when there is none", () => {
    expect([shapeOf(null, { type: ["number", "null"] }), shapeOf(3), shapeOf([]), shapeOf(null)]).toEqual(["number", "number", "array", "text"]);
    expect(keysOf({ b: 1 }, { properties: { a: {}, b: {} } })).toEqual(["b", "a"]);
  });
  it("finds the value that stopped a calculation", () => {
    expect(stoppedAt("load-schedule.boards[0].simultaneity: expected a number, got None", ["load-schedule"])).toEqual({ module: "load-schedule", path: "boards[0].simultaneity" });
    expect(stoppedAt("the harness is not installed", ["load-schedule"])).toBeNull();
    expect(lastField("boards[0].simultaneity")).toBe("simultaneity");
  });
});

describe("the names of the fields", () => {
  it("gives the name and the unit, and the identifier as words when it has no name", () => {
    expect(fieldName("length_m", "es")).toEqual({ name: "Longitud", unit: "m" });
    expect(fieldName("length_m", "en")).toEqual({ name: "Length", unit: "m" });
    expect(fieldName("soil_resistivity_km_w", "es")).toEqual({ name: "Resistividad térmica del suelo", unit: "K·m/W" });
    expect(fieldName("circuit_a", "es")).toEqual({ name: "Circuito A", unit: "" });
    expect(fieldName("some_new_thing", "es")).toEqual({ name: "Some new thing", unit: "" });
    expect(moduleName("load-schedule", "es")).toBe("Cuadro de cargas");
    expect(choicesOf("low-voltage", "load-schedule", "kind")).toContain("sockets");
    expect(choicesOf("low-voltage", "x", "constructor")).toEqual([]);
    expect(choicesOf("fire-protection", "design-basis", "material")).toEqual([]);
  });
});
