import { describe, expect, it } from "vitest";
import { validarCompletarReponer } from "../../src/domain/rebalanceo.js";

const tarea = { estado: "ASIGNADA", asignadaA: "u4" };
const veh = (id: string) => ({ id, estado: "DISPONIBLE", estacionId: "ST-01" });
const cuerpo = (n: number) => ({ origenId: "ST-01", vehiculoIds: Array.from({ length: n }, (_, i) => `B-${i}`) });
const vehs = (n: number) => Array.from({ length: n }, (_, i) => veh(`B-${i}`));
const codigo = (f: () => void) => {
  try {
    f();
  } catch (e) {
    return (e as { code: string }).code;
  }
  return null;
};

describe("validarCompletarReponer", () => {
  it("no ASIGNADA da TRANSICION_INVALIDA antes que el titular", () => {
    expect(codigo(() => validarCompletarReponer({ estado: "PENDIENTE", asignadaA: "u5" }, "u4", cuerpo(1), vehs(1), 5))).toBe("TRANSICION_INVALIDA");
  });
  it("asignada a otro operario da ROL_NO_AUTORIZADO", () => {
    expect(codigo(() => validarCompletarReponer({ estado: "ASIGNADA", asignadaA: "u5" }, "u4", cuerpo(1), vehs(1), 5))).toBe("ROL_NO_AUTORIZADO");
  });
  it("lista vacía gana a docks llenos", () => {
    expect(codigo(() => validarCompletarReponer(tarea, "u4", cuerpo(0), [], 0))).toBe("VEHICULOS_INSUFICIENTES");
  });
  it("límite de docks: n cabe, n+1 no", () => {
    expect(codigo(() => validarCompletarReponer(tarea, "u4", cuerpo(2), vehs(2), 2))).toBeNull();
    expect(codigo(() => validarCompletarReponer(tarea, "u4", cuerpo(3), vehs(3), 2))).toBe("ESTACION_LLENA");
  });
  it("vehículo no disponible gana a estación llena", () => {
    expect(codigo(() => validarCompletarReponer(tarea, "u4", cuerpo(1), [], 0))).toBe("VEHICULO_NO_DISPONIBLE");
  });
});
