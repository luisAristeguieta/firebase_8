import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  startAt,
  type DocumentData,
  type Query,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { db } from "../firebase";
import type { Vehiculo, VehiculoDoc } from "../types/vehiculo";

export const TAMANO_PAGINA = 10;

export interface PaginaVehiculosResult {
  vehiculos: VehiculoDoc[];
  ultimoDocumento: QueryDocumentSnapshot<DocumentData> | null;
  primerDocumento: QueryDocumentSnapshot<DocumentData> | null;
  hayMas: boolean;
}

const vehiculosRef = collection(db, "vehiculos");

function mapearSnapshot(
  docs: QueryDocumentSnapshot<DocumentData>[]
): PaginaVehiculosResult {
  const vehiculos: VehiculoDoc[] = docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Vehiculo),
  }));

  return {
    vehiculos,
    primerDocumento: docs.length > 0 ? docs[0] : null,
    ultimoDocumento: docs.length > 0 ? docs[docs.length - 1] : null,
    hayMas: docs.length === TAMANO_PAGINA,
  };
}

async function ejecutarConsultaPaginada(
  q: Query<DocumentData>
): Promise<PaginaVehiculosResult> {
  const snapshot = await getDocs(q);
  return mapearSnapshot(snapshot.docs);
}

/** Obtiene la primera página (10 registros) ordenada por marca ascendente. */
export async function obtenerPrimeraPaginaVehiculos(): Promise<PaginaVehiculosResult> {
  const q = query(
    vehiculosRef,
    orderBy("marca", "asc"),
    limit(TAMANO_PAGINA)
  );
  return ejecutarConsultaPaginada(q);
}

/** Obtiene la siguiente página de 10 registros usando startAfter(ultimoDocumento). */
export async function obtenerSiguientePaginaVehiculos(
  ultimoDocumento: QueryDocumentSnapshot<DocumentData>
): Promise<PaginaVehiculosResult> {
  const q = query(
    vehiculosRef,
    orderBy("marca", "asc"),
    startAfter(ultimoDocumento),
    limit(TAMANO_PAGINA)
  );
  return ejecutarConsultaPaginada(q);
}

/** Obtiene una página previa de 10 registros usando startAt(cursorInicio). */
export async function obtenerPaginaDesdeCursor(
  cursorInicio: QueryDocumentSnapshot<DocumentData>
): Promise<PaginaVehiculosResult> {
  const q = query(
    vehiculosRef,
    orderBy("marca", "asc"),
    startAt(cursorInicio),
    limit(TAMANO_PAGINA)
  );
  return ejecutarConsultaPaginada(q);
}
