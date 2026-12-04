import { describe, expect, it } from "vitest";
import { reponerResuelta, retirarResuelta, tareasACancelar } from "../../src/domain/rebalanceo.js";

describe("cancelación de tareas [CR2-W10]", () => {
  it("reponerResuelta en el borde exacto: 3 de 12 sí, 2 de 12 no", () => {
    expect(reponerResuelta(12, 3)).toBe(true);
    expect(reponerResuelta(12, 2)).toBe(false);
  });

  it("retirarResuelta en el borde exacto: 2 de 14 sí, 1 de 14 no", () => {
    expect(retirarResuelta(14, 2)).toBe(true);
    expect(retirarResuelta(14, 1)).toBe(false);
  });

  it("cancela RECARGAR con patinete AVERIADO y batería baja", () => {
    const p = { id: 1, tipo: "RECARGAR", estacionId: "ST-01", vehiculoId: "P-018" };
    const v = { id: "P-018", tipo: "PATINETE", estacionId: "ST-01", zonaId: null, estado: "AVERIADO", bateria: 10 };
    expect(tareasACancelar([p], [], [], [v])).toEqual([1]);
  });

  it("no cancela RECARGAR con batería baja y patinete DISPONIBLE", () => {
    const p = { id: 1, tipo: "RECARGAR", estacionId: "ST-01", vehiculoId: "P-018" };
    const v = { id: "P-018", tipo: "PATINETE", estacionId: "ST-01", zonaId: null, estado: "DISPONIBLE", bateria: 10 };
    expect(tareasACancelar([p], [], [], [v])).toEqual([]);
  });
});
