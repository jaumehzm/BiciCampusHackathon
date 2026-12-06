import { describe, it, expect } from "vitest";
import { calcularTop3, disponibilidadPct, tiempoMedioResolucionMin } from "../../src/domain/panel";

describe("tiempoMedioResolucionMin [CR2-W11]", () => {
  const now = new Date("2026-12-08T10:00:00+01:00");
  it("excluye el límite exacto de 168 h", () => {
    const r = tiempoMedioResolucionMin(
      [
        { creadaEn: "2026-12-01T09:00:00+01:00", hechaEn: "2026-12-01T10:00:00+01:00" },
        { creadaEn: "2026-12-07T09:30:00+01:00", hechaEn: "2026-12-07T10:00:00+01:00" },
      ],
      now,
    );
    expect(r).toBe(30);
  });
  it("redondea hacia arriba la media no entera", () => {
    const r = tiempoMedioResolucionMin(
      [
        { creadaEn: "2026-12-07T09:30:00+01:00", hechaEn: "2026-12-07T10:00:00+01:00" },
        { creadaEn: "2026-12-07T09:29:00+01:00", hechaEn: "2026-12-07T10:00:00+01:00" },
      ],
      now,
    );
    expect(r).toBe(31);
  });
  it("sin tareas da 0", () => {
    expect(tiempoMedioResolucionMin([], now)).toBe(0);
  });
});

describe("disponibilidadPct", () => {
  it("redondea half-up a 1 decimal", () => {
    expect(disponibilidadPct(79, 80)).toBe(98.8);
    expect(disponibilidadPct(78, 79)).toBe(98.7);
    expect(disponibilidadPct(0, 0)).toBe(0);
    expect(disponibilidadPct(79, 79)).toBe(100);
  });
});

describe("calcularTop3", () => {
  const now = new Date("2026-12-08T10:00:00+01:00");
  it("desempata por id y excluye exactamente 168 h", () => {
    const r = calcularTop3(
      [
        { origenId: "ST-02", inicio: "2026-12-07T10:00:00+01:00" },
        { origenId: "ST-01", inicio: "2026-12-07T10:00:00+01:00" },
        { origenId: "ST-03", inicio: "2026-12-01T10:00:00+01:00" },
      ],
      now,
    );
    expect(r).toEqual([
      { estacionId: "ST-01", salidas: 1 },
      { estacionId: "ST-02", salidas: 1 },
    ]);
  });
});
