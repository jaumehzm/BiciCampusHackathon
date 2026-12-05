import { describe, expect, it } from "vitest";
import { negocio } from "../../src/domain/negocio.js";
import { puedeTomar } from "../../src/domain/rebalanceo.js";

const max = negocio.tareasAsignadasMax;

describe("puedeTomar [CR2-W7]", () => {
  it("PENDIENTE con cupo-1 puede tomar", () => {
    expect(() => puedeTomar("PENDIENTE", max - 1)).not.toThrow();
  });
  it("PENDIENTE con el cupo lleno da CUPO_OPERARIO", () => {
    expect(() => puedeTomar("PENDIENTE", max)).toThrow(expect.objectContaining({ code: "CUPO_OPERARIO" }));
  });
  it.each(["ASIGNADA", "HECHA", "CANCELADA"])("%s con cupo lleno da TRANSICION_INVALIDA", (estado) => {
    expect(() => puedeTomar(estado, max)).toThrow(expect.objectContaining({ code: "TRANSICION_INVALIDA" }));
  });
});
