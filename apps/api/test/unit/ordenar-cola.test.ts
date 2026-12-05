import { describe, expect, it } from "vitest";
import { ordenarCola } from "../../src/domain/rebalanceo.js";

describe("ordenarCola [CR2-W6]", () => {
  it("compara creadaEn por instante, no como texto (+01:00 y Z)", () => {
    const r = ordenarCola([
      { id: 1, prioridad: "MEDIA", creadaEn: "2026-12-01T09:30:00+01:00" }, // 08:30Z
      { id: 2, prioridad: "MEDIA", creadaEn: "2026-12-01T08:00:00Z" }, // más antigua
    ]);
    expect(r.map((t) => t.id)).toEqual([2, 1]);
  });

  it("mismo instante en distinta zona: desempata por id", () => {
    const r = ordenarCola([
      { id: 5, prioridad: "ALTA", creadaEn: "2026-12-01T08:00:00Z" },
      { id: 3, prioridad: "ALTA", creadaEn: "2026-12-01T09:00:00+01:00" },
    ]);
    expect(r.map((t) => t.id)).toEqual([3, 5]);
  });
});
