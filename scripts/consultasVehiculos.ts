import {
  collection,
  getDocs,
  orderBy,
  query,
  terminate,
  where,
  type DocumentData,
  type Query,
} from "firebase/firestore";
import { db } from "../src/firebase.ts";
import type { Vehiculo, VehiculoDoc } from "../src/types/vehiculo.ts";

const vehiculosRef = collection(db, "vehiculos");

async function ejecutarConsulta(
  titulo: string,
  q: Query<DocumentData>
): Promise<boolean> {
  console.log(`\n=== ${titulo} ===`);
  try {
    const snapshot = await getDocs(q);
    const resultados: VehiculoDoc[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Vehiculo),
    }));

    console.log(`Total encontrados: ${resultados.length}`);
    if (resultados.length === 0) {
      console.log("Sin resultados.");
    } else {
      console.table(
        resultados.map(({ id, marca, modelo, tipo, anio, precio, stock }) => ({
          id,
          marca,
          modelo,
          tipo,
          anio,
          precio,
          stock,
        }))
      );
    }
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Error en "${titulo}": ${message}`);
    return false;
  }
}

async function main(): Promise<void> {
  const consultas: Array<{ titulo: string; q: Query<DocumentData> }> = [
    {
      titulo: "Consulta 1: Disponibles (stock > 0) ordenados por precio ASC",
      q: query(vehiculosRef, where("stock", ">", 0), orderBy("precio", "asc")),
    },
    {
      titulo: 'Consulta 2: SUV disponibles (tipo == "SUV", stock > 0) por precio ASC',
      q: query(
        vehiculosRef,
        where("tipo", "==", "SUV"),
        where("stock", ">", 0),
        orderBy("precio", "asc")
      ),
    },
    {
      titulo:
        "Consulta 3: Rango de precio ($20,000 - $40,000) con stock > 0 por precio ASC",
      q: query(
        vehiculosRef,
        where("precio", ">=", 20000),
        where("precio", "<=", 40000),
        where("stock", ">", 0),
        orderBy("precio", "asc")
      ),
    },
    {
      titulo:
        'Consulta 4 (Reto): Sedan recientes (tipo == "Sedan", anio >= 2023, stock > 0) por anio DESC',
      q: query(
        vehiculosRef,
        where("tipo", "==", "Sedan"),
        where("anio", ">=", 2023),
        where("stock", ">", 0),
        orderBy("anio", "desc")
      ),
    },
  ];

  let exitosas = 0;
  for (const { titulo, q } of consultas) {
    const ok = await ejecutarConsulta(titulo, q);
    if (ok) exitosas++;
  }

  console.log(
    `\nResumen: ${exitosas}/${consultas.length} consultas ejecutadas correctamente.`
  );
  await terminate(db);

  if (exitosas < consultas.length) {
    process.exit(1);
  }
}

main().catch(async (error) => {
  console.error("Error inesperado:", error);
  await terminate(db);
  process.exit(1);
});
