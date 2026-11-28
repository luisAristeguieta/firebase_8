import { useEffect, useState } from "react";
import type { DocumentData, QueryDocumentSnapshot } from "firebase/firestore";
import {
  obtenerPaginaDesdeCursor,
  obtenerPrimeraPaginaVehiculos,
  obtenerSiguientePaginaVehiculos,
  TAMANO_PAGINA,
} from "../services/paginacionVehiculosService";
import type { TipoVehiculo, VehiculoDoc } from "../types/vehiculo";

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

export function VehiculoListaPaginada() {
  const [vehiculos, setVehiculos] = useState<VehiculoDoc[]>([]);
  const [paginaActual, setPaginaActual] = useState<number>(1);
  const [ultimoDoc, setUltimoDoc] =
    useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [cursoresInicio, setCursoresInicio] = useState<
    QueryDocumentSnapshot<DocumentData>[]
  >([]);
  const [hayMas, setHayMas] = useState<boolean>(false);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelado = false;

    async function cargarPrimeraPagina() {
      setCargando(true);
      setError(null);
      try {
        const res = await obtenerPrimeraPaginaVehiculos();
        if (!cancelado) {
          setVehiculos(res.vehiculos);
          setUltimoDoc(res.ultimoDocumento);
          setCursoresInicio(res.primerDocumento ? [res.primerDocumento] : []);
          setHayMas(res.hayMas);
          setPaginaActual(1);
        }
      } catch (err) {
        if (!cancelado) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudo cargar la primera página de vehículos."
          );
        }
      } finally {
        if (!cancelado) {
          setCargando(false);
        }
      }
    }

    void cargarPrimeraPagina();
    return () => {
      cancelado = true;
    };
  }, []);

  async function manejarSiguiente() {
    if (!ultimoDoc || !hayMas || cargando) return;
    setCargando(true);
    setError(null);
    try {
      const res = await obtenerSiguientePaginaVehiculos(ultimoDoc);
      if (res.vehiculos.length === 0) {
        setHayMas(false);
        return;
      }
      setVehiculos(res.vehiculos);
      setUltimoDoc(res.ultimoDocumento);
      if (res.primerDocumento) {
        setCursoresInicio((prev) => [...prev, res.primerDocumento!]);
      }
      setHayMas(res.hayMas);
      setPaginaActual((prev) => prev + 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Error al cargar la página siguiente."
      );
    } finally {
      setCargando(false);
    }
  }

  async function manejarAnterior() {
    if (paginaActual <= 1 || cargando) return;
    const nuevaPagina = paginaActual - 1;
    const cursorObjetivo = cursoresInicio[nuevaPagina - 1];

    setCargando(true);
    setError(null);
    try {
      const res = cursorObjetivo
        ? await obtenerPaginaDesdeCursor(cursorObjetivo)
        : await obtenerPrimeraPaginaVehiculos();

      setVehiculos(res.vehiculos);
      setUltimoDoc(res.ultimoDocumento);
      setCursoresInicio((prev) => prev.slice(0, nuevaPagina));
      setHayMas(res.hayMas);
      setPaginaActual(nuevaPagina);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Error al cargar la página anterior."
      );
    } finally {
      setCargando(false);
    }
  }

  const inicioRango = (paginaActual - 1) * TAMANO_PAGINA + 1;
  const finRango = inicioRango + vehiculos.length - 1;

  return (
    <section className="pagination-card">
      <div className="pagination-card__header">
        <div>
          <h2 className="pagination-card__title">
            Listado Paginado (10 por página)
          </h2>
          <p className="pagination-card__subtitle">
            Consulta real en Firestore con{" "}
            <code>orderBy("marca", "asc")</code>, <code>limit(10)</code> y{" "}
            <code>startAfter(ultimoDocumento)</code>.
          </p>
        </div>
        <div className="pagination-card__badges">
          <span className="pagination-pill pagination-pill--page">
            Página {paginaActual}
          </span>
          <span className="pagination-pill">
            {vehiculos.length > 0
              ? `Registros ${inicioRango}–${finRango} (${vehiculos.length} visibles)`
              : "Sin registros"}
          </span>
        </div>
      </div>

      {cargando ? (
        <div className="state-box">
          Cargando página {paginaActual} desde Firestore...
        </div>
      ) : error ? (
        <div className="state-box state-box--error">
          <strong>Error al consultar Firestore:</strong> {error}
        </div>
      ) : vehiculos.length === 0 ? (
        <div className="state-box">
          No hay vehículos disponibles en esta página.
        </div>
      ) : (
        <div className="table-scroll">
          <table className="vehicles-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Marca</th>
                <th>Modelo</th>
                <th>Tipo</th>
                <th>Año</th>
                <th>Precio</th>
                <th>Stock</th>
              </tr>
            </thead>
            <tbody>
              {vehiculos.map((v, idx) => (
                <tr key={v.id}>
                  <td className="row-index">{inicioRango + idx}</td>
                  <td className="brand-cell">{v.marca}</td>
                  <td>{v.modelo}</td>
                  <td>
                    <span className={`type-badge ${CLASE_TIPO[v.tipo] ?? ""}`}>
                      {v.tipo}
                    </span>
                  </td>
                  <td>{v.anio}</td>
                  <td className="price-cell">{formatoPrecio.format(v.precio)}</td>
                  <td>
                    <span
                      className={`stock-pill ${
                        v.stock === 0 ? "stock-pill--zero" : "stock-pill--ok"
                      }`}
                    >
                      {v.stock === 0 ? "Sin stock" : `${v.stock} uds`}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="pagination-controls">
        <button
          type="button"
          className="pagination-btn"
          onClick={() => void manejarAnterior()}
          disabled={paginaActual <= 1 || cargando}
        >
          ← Anterior
        </button>

        <span className="pagination-controls__info">
          Página <strong>{paginaActual}</strong> · Mostrando{" "}
          {vehiculos.length} de {TAMANO_PAGINA} máx.
        </span>

        <button
          type="button"
          className="pagination-btn pagination-btn--primary"
          onClick={() => void manejarSiguiente()}
          disabled={!hayMas || vehiculos.length < TAMANO_PAGINA || cargando}
        >
          Siguiente →
        </button>
      </div>
    </section>
  );
}
