import { describe, expect, it } from "vitest";
import { filaViaje, formatearImporteEur, minutosViaje } from "../../src/domain/exportacion.js";

describe("contenido del CSV de viajes", () => {
  it("formatea importes en euros con coma", () => {
    expect([0, 50, 200, 1100].map(formatearImporteEur)).toEqual(["0,00", "0,50", "2,00", "11,00"]);
  });

  it("minutos redondea hacia arriba, con Z y con +01:00", () => {
    expect(minutosViaje("2026-11-05T10:00:00Z", "2026-11-05T10:10:00Z")).toBe(10);
    expect(minutosViaje("2026-11-05T10:00:00Z", "2026-11-05T10:10:01Z")).toBe(11);
    expect(minutosViaje("2026-11-05T10:00:00+01:00", "2026-11-05T09:31:00Z")).toBe(31);
  });

  it("fila con zona como destino y total sumado", () => {
    const f = filaViaje({
      codigo: "BC-0101", vehiculo_id: "P-002", tipo: "PATINETE", origen_id: "ST-01", destino_id: null,
      zona_id: "Z-01", inicio: "2026-12-01T08:10:00Z", fin: "2026-12-01T08:20:00Z", importe_cent: 200, recargo_cent: 500,
    });
    expect(f).toEqual(["BC-0101", "P-002", "PATINETE", "ST-01", "Z-01", "2026-12-01T09:10", "2026-12-01T09:20", "10", "2,00", "5,00", "7,00"]);
  });
});
