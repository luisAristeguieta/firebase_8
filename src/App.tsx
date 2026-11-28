import { useEffect, useState } from "react";
import "./App.css";
import { VehiculoListaPaginada } from "./components/VehiculoListaPaginada.tsx";
import {
  CONSULTAS_VEHICULOS,
  ejecutarConsultaVehiculos,
  type ConsultaVehiculoId,
} from "./services/vehiculoService.ts";
import type { TipoVehiculo, VehiculoDoc } from "./types/vehiculo.ts";

const CLASE_TIPO: Record<TipoVehiculo, string> = {
  SUV: "type-badge--suv",
  Sedan: "type-badge--sedan",
  Pickup: "type-badge--pickup",
  Hatchback: "type-badge--hatchback",
};

const formatoPrecio = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function App() {
  const [consultaActiva, setConsultaActiva] =
    useState<ConsultaVehiculoId>("todas");
  const [vehiculos, setVehiculos] = useState<VehiculoDoc[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (consultaActiva === "todas") {
      return;
    }

    let cancelado = false;

    async function cargarVehiculos() {
      setCargando(true);
      setError(null);
      try {
        const datos = await ejecutarConsultaVehiculos(consultaActiva);
        if (!cancelado) {
          setVehiculos(datos);
        }
      } catch (err) {
        if (!cancelado) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron consultar los vehículos."
          );
        }
      } finally {
        if (!cancelado) {
          setCargando(false);
        }
      }
    }

    void cargarVehiculos();
    return () => {
      cancelado = true;
    };
  }, [consultaActiva]);

  const definicionActiva =
    CONSULTAS_VEHICULOS.find((c) => c.id === consultaActiva) ??
    CONSULTAS_VEHICULOS[0];

  return (
    <div className="app-wrapper">
      <div className="collage-blob collage-blob--mint" aria-hidden="true" />
      <div
        className="collage-blob collage-blob--periwinkle"
        aria-hidden="true"
      />

      <header className="app-header">
        <span className="app-header__tag">Taller 8 · Paginación Eficiente</span>
        <h1 className="app-header__title">Catálogo de Vehículos</h1>
        <p className="app-header__subtitle">
          Paginación real de 10 en 10 registros con Cloud Firestore usando{" "}
          <code>orderBy()</code>, <code>limit(10)</code> y{" "}
          <code>startAfter()</code>.
        </p>
      </header>

      <section className="query-panel" aria-label="Consultas compuestas">
        <div className="query-pills" role="tablist">
          {CONSULTAS_VEHICULOS.map((consulta) => {
            const esActiva = consulta.id === consultaActiva;
            return (
              <button
                key={consulta.id}
                type="button"
                role="tab"
                aria-selected={esActiva}
                className={`query-pill ${esActiva ? "query-pill--active" : ""}`}
                onClick={() => setConsultaActiva(consulta.id)}
              >
                {consulta.etiqueta}
              </button>
            );
          })}
        </div>

        <div className="query-meta">
          <div>
            <h2 className="query-meta__title">{definicionActiva.titulo}</h2>
            <code className="query-meta__code">
              {definicionActiva.expresion}
            </code>
          </div>
          <span className="query-meta__count">
            {consultaActiva === "todas"
              ? "10 por página"
              : cargando
                ? "Consultando..."
                : `${vehiculos.length} resultados`}
          </span>
        </div>
      </section>

      {consultaActiva === "todas" ? (
        <VehiculoListaPaginada />
      ) : cargando ? (
        <div className="state-card">Cargando vehículos desde Firestore...</div>
      ) : error ? (
        <div className="state-card state-card--error" role="alert">
          Error al ejecutar la consulta: {error}
        </div>
      ) : vehiculos.length === 0 ? (
        <div className="state-card">
          No se encontraron vehículos para esta consulta.
        </div>
      ) : (
        <main className="vehicles-grid">
          {vehiculos.map((v) => (
            <article key={v.id} className="vehicle-card">
              <div>
                <div className="vehicle-card__top">
                  <span className={`type-badge ${CLASE_TIPO[v.tipo]}`}>
                    {v.tipo}
                  </span>
                  <span className="vehicle-card__year">Año {v.anio}</span>
                </div>
                <p className="vehicle-card__brand">{v.marca}</p>
                <h3 className="vehicle-card__model">{v.modelo}</h3>
              </div>

              <div className="vehicle-card__footer">
                <span className="vehicle-card__price">
                  {formatoPrecio.format(v.precio)}
                </span>
                <span
                  className={`stock-pill ${
                    v.stock > 0 ? "stock-pill--available" : "stock-pill--empty"
                  }`}
                >
                  {v.stock > 0 ? `Stock: ${v.stock}` : "Agotado (0)"}
                </span>
              </div>
            </article>
          ))}
        </main>
      )}
    </div>
  );
}

export default App;
