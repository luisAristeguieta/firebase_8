import {
  collection,
  getDocs,
  orderBy,
  query,
  where,
  type DocumentData,
  type Query,
} from "firebase/firestore";
import { db } from "../firebase.ts";
import type { Vehiculo, VehiculoDoc } from "../types/vehiculo.ts";

export type ConsultaVehiculoId =
  | "todas"
  | "disponibles"
  | "suv"
  | "rango_precio"
  | "sedan_reciente";

export interface DefinicionConsulta {
  id: ConsultaVehiculoId;
  etiqueta: string;
  titulo: string;
  expresion: string;
}

export const CONSULTAS_VEHICULOS: DefinicionConsulta[] = [
  {
    id: "todas",
    etiqueta: "Todos",
    titulo: "Catálogo completo",
    expresion: 'orderBy("precio", "asc")',
  },
  {
    id: "disponibles",
    etiqueta: "Consulta 1 · Disponibles",
    titulo: "Vehículos con stock disponible",
    expresion: 'where("stock", ">", 0) + orderBy("precio", "asc")',
  },
  {
    id: "suv",
    etiqueta: "Consulta 2 · SUV",
    titulo: "SUVs disponibles por precio",
    expresion: 'where("tipo", "==", "SUV") + where("stock", ">", 0) + orderBy("precio", "asc")',
  },
  {
    id: "rango_precio",
    etiqueta: "Consulta 3 · $20k–$40k",
    titulo: "Disponibles entre $20,000 y $40,000",
    expresion:
      'where("precio", ">=", 20000) + where("precio", "<=", 40000) + where("stock", ">", 0) + orderBy("precio", "asc")',
  },
  {
    id: "sedan_reciente",
    etiqueta: "Consulta 4 · Reto Sedan",
    titulo: "Sedán recientes (2023+) disponibles",
    expresion:
      'where("tipo", "==", "Sedan") + where("anio", ">=", 2023) + where("stock", ">", 0) + orderBy("anio", "desc")',
  },
];

const vehiculosRef = collection(db, "vehiculos");

function construirQuery(consultaId: ConsultaVehiculoId): Query<DocumentData> {
  switch (consultaId) {
    case "disponibles":
      return query(vehiculosRef, where("stock", ">", 0), orderBy("precio", "asc"));
    case "suv":
      return query(
        vehiculosRef,
        where("tipo", "==", "SUV"),
        where("stock", ">", 0),
        orderBy("precio", "asc")
      );
    case "rango_precio":
      return query(
        vehiculosRef,
        where("precio", ">=", 20000),
        where("precio", "<=", 40000),
        where("stock", ">", 0),
        orderBy("precio", "asc")
      );
    case "sedan_reciente":
      return query(
        vehiculosRef,
        where("tipo", "==", "Sedan"),
        where("anio", ">=", 2023),
        where("stock", ">", 0),
        orderBy("anio", "desc")
      );
    case "todas":
      return query(vehiculosRef, orderBy("precio", "asc"));
  }
}

export async function ejecutarConsultaVehiculos(
  consultaId: ConsultaVehiculoId
): Promise<VehiculoDoc[]> {
  const snapshot = await getDocs(construirQuery(consultaId));
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Vehiculo),
  }));
}
