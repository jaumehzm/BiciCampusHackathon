import { useEffect, useState, type PointerEvent } from "react";
import "./estilo/tokens.css";
import "./estilo/global.css";
import { PaginaEstilo } from "./estilo/PaginaEstilo";
import { BuscadorVehiculos } from "./paginas/BuscadorVehiculos";
import { FichaVehiculo } from "./paginas/FichaVehiculo";
import { PaginaCuenta } from "./paginas/PaginaCuenta";
import { PaginaPanel } from "./paginas/PaginaPanel";
import { Paneles } from "./paginas/Paneles";
import { ProveedorSesion } from "./Sesion";
import { Enlace } from "./paginas/comun";
import { DetalleEstacion, ListadoEstaciones } from "./paginas/Estaciones";

function Pantalla({ ruta }: { ruta: string }) {
  const detalle = ruta.match(/^\/estaciones\/([^/]+)$/);
  const ficha = ruta.match(/^\/vehiculos\/([^/]+)$/);
  if (ruta === "/panel") return <PaginaPanel />;
  if (ruta === "/cuenta") return <PaginaCuenta />;
  if (ruta === "/vehiculos") return <BuscadorVehiculos />;
  if (ficha) return <FichaVehiculo id={decodeURIComponent(ficha[1])} />;
  if (detalle) return <DetalleEstacion id={decodeURIComponent(detalle[1])} />;
  return <ListadoEstaciones />;
}

// Brillo que sigue al puntero dentro de cada panel de vidrio (§4).
function brillo(e: PointerEvent<HTMLElement>) {
  const panel = (e.target as HTMLElement).closest<HTMLElement>(".vidrio");
  if (!panel) return;
  const r = panel.getBoundingClientRect();
  panel.style.setProperty("--mx", `${e.clientX - r.left}px`);
  panel.style.setProperty("--my", `${e.clientY - r.top}px`);
}

export function App() {
  // Sin router: la ruta es location.pathname y se actualiza con popstate.
  const [ruta, setRuta] = useState(location.pathname);
  useEffect(() => {
    const alCambiar = () => setRuta(location.pathname);
    window.addEventListener("popstate", alCambiar);
    return () => window.removeEventListener("popstate", alCambiar);
  }, []);

  if (ruta === "/estilo") return <PaginaEstilo />;
  const enPanel = ruta === "/panel";
  const enCuenta = ruta === "/cuenta";
  const enVehiculos =ruta === "/vehiculos" || ruta.startsWith("/vehiculos/");
  return (
    <ProveedorSesion ruta={ruta}>
    <div className="app" onPointerMove={brillo}>
      <div className="fondo" aria-hidden="true">
        <div className="manchas">
          <div className="mancha mancha-cielo" />
          <div className="mancha mancha-menta" />
          <div className="mancha mancha-ambar" />
          <div className="mancha mancha-lavanda" />
        </div>
        <svg className="grano">
          <filter id="grano">
            <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" />
          </filter>
          <rect width="100%" height="100%" filter="url(#grano)" />
        </svg>
      </div>
      <header className="barra vidrio">
        <h2 className="marca">BiciCampus</h2>
        <nav aria-label="Principal">
          <Enlace a="/estaciones" className="pestana" actual={!enVehiculos && !enPanel && !enCuenta}>Estaciones</Enlace>
          <Enlace a="/vehiculos" className="pestana" actual={enVehiculos}>Vehículos</Enlace>
          <Enlace a="/panel" className="pestana" actual={enPanel}>Panel</Enlace>
          <Enlace a="/cuenta" className="pestana" actual={enCuenta}>Mi cuenta</Enlace>
        </nav>
      </header>
      <main>
        <Paneles />
        <Pantalla ruta={ruta} />
      </main>
    </div>
    </ProveedorSesion>
  );
}
