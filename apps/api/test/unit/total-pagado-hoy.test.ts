import { describe, expect, it } from "vitest";
import { totalPagadoHoy } from "../../src/domain/tarifas.js";

const p = (fin: string, importeCent: number, recargoCent = 0) => ({ fin: new Date(fin), importeCent, recargoCent });

describe("totalPagadoHoy [E3-R9]", () => {
  const now = new Date("2026-12-01T00:00:00+01:00");
  it("lista vacía da 0", () => {
    expect(totalPagadoHoy([], now)).toBe(0);
  });
  it("las 23:50 del día anterior no cuentan y las 00:00 sí", () => {
    const lista = [p("2026-11-30T23:50:00+01:00", 400), p("2026-12-01T00:00:00+01:00", 100, 50)];
    expect(totalPagadoHoy(lista, now)).toBe(150);
  });
});
