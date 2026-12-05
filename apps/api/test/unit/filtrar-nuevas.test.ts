import { describe, expect, it } from "vitest";
import { filtrarNuevas } from "../../src/domain/rebalanceo.js";

const rep = (estacionId: string) => ({ tipo: "REPONER", estacionId, vehiculoId: null });
const ret = (estacionId: string) => ({ tipo: "RETIRAR", estacionId, vehiculoId: null });
const rec = (vehiculoId: string) => ({ tipo: "RECARGAR", estacionId: "ST-01", vehiculoId });

describe("filtrarNuevas [CR2-W5]", () => {
  it("una abierta bloquea la candidata de su clave", () => {
    expect(filtrarNuevas([rep("ST-01")], [rep("ST-01")])).toEqual([]);
    expect(filtrarNuevas([rec("P-001")], [rec("P-001")])).toEqual([]);
  });
  it("sin abiertas (HECHA/CANCELADA no se pasan) pasa todo", () => {
    expect(filtrarNuevas([rep("ST-01")], [])).toEqual([rep("ST-01")]);
  });
  it("REPONER y RETIRAR de la misma estación coexisten", () => {
    expect(filtrarNuevas([ret("ST-01")], [rep("ST-01")])).toEqual([ret("ST-01")]);
  });
  it("estaciones y vehículos distintos son independientes", () => {
    expect(filtrarNuevas([rep("ST-02"), rec("P-002")], [rep("ST-01"), rec("P-001")])).toHaveLength(2);
  });
});
