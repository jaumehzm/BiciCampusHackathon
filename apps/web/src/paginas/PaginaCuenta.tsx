import { useState } from "react";
import { descargarViajes } from "../api";
import { Aviso409, textoAviso } from "./Paneles";

export function PaginaCuenta() {
  const [descargando, setDescargando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  async function descargar() {
    setAviso(null);
    setDescargando(true);
    try {
      const url = URL.createObjectURL(await descargarViajes());
      const a = document.createElement("a");
      a.href = url;
      a.download = "viajes.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setAviso(textoAviso(e));
    }
    setDescargando(false);
  }

  return (
    <section className="vidrio panel" aria-labelledby="cuenta-titulo">
      <h2 id="cuenta-titulo">Mi cuenta</h2>
      <button type="button" className="boton" disabled={descargando} aria-busy={descargando} onClick={() => void descargar()}>
        {descargando ? "Descargando tus viajes" : "Descargar mis viajes"}
      </button>
      <Aviso409 texto={aviso} />
    </section>
  );
}
