import { addDoc, collection, getDocs, terminate } from "firebase/firestore";
import { db } from "../src/firebase.ts";
import type { Vehiculo } from "../src/types/vehiculo.ts";

const vehiculosAdicionales: Vehiculo[] = [
  // Sedans
  { marca: "Audi", modelo: "A4", precio: 44900, stock: 4, anio: 2025, tipo: "Sedan" },
  { marca: "Mercedes-Benz", modelo: "C300", precio: 51200, stock: 3, anio: 2025, tipo: "Sedan" },
  { marca: "Subaru", modelo: "Legacy", precio: 26400, stock: 7, anio: 2024, tipo: "Sedan" },
  { marca: "Volkswagen", modelo: "Jetta", precio: 23800, stock: 9, anio: 2024, tipo: "Sedan" },
  { marca: "Chevrolet", modelo: "Onix", precio: 16900, stock: 14, anio: 2023, tipo: "Sedan" },

  // SUVs
  { marca: "Audi", modelo: "Q5", precio: 53500, stock: 2, anio: 2025, tipo: "SUV" },
  { marca: "BMW", modelo: "X3", precio: 55800, stock: 3, anio: 2025, tipo: "SUV" },
  { marca: "Chevrolet", modelo: "Tracker", precio: 24900, stock: 11, anio: 2024, tipo: "SUV" },
  { marca: "Nissan", modelo: "X-Trail", precio: 34200, stock: 6, anio: 2024, tipo: "SUV" },
  { marca: "Subaru", modelo: "Forester", precio: 35900, stock: 5, anio: 2025, tipo: "SUV" },
  { marca: "Suzuki", modelo: "Grand Vitara", precio: 27400, stock: 8, anio: 2024, tipo: "SUV" },
  { marca: "Volkswagen", modelo: "Tiguan", precio: 37800, stock: 4, anio: 2025, tipo: "SUV" },

  // Pickups
  { marca: "Mitsubishi", modelo: "L200", precio: 38900, stock: 6, anio: 2024, tipo: "Pickup" },
  { marca: "Isuzu", modelo: "D-Max", precio: 40500, stock: 4, anio: 2025, tipo: "Pickup" },
  { marca: "Volkswagen", modelo: "Amarok", precio: 47200, stock: 3, anio: 2025, tipo: "Pickup" },
  { marca: "GMC", modelo: "Sierra", precio: 62500, stock: 2, anio: 2026, tipo: "Pickup" },

  // Hatchbacks
  { marca: "Honda", modelo: "Civic Hatchback", precio: 28400, stock: 5, anio: 2025, tipo: "Hatchback" },
  { marca: "Hyundai", modelo: "i20", precio: 18500, stock: 10, anio: 2024, tipo: "Hatchback" },
  { marca: "Kia", modelo: "Rio Hatchback", precio: 17900, stock: 12, anio: 2023, tipo: "Hatchback" },
  { marca: "Peugeot", modelo: "208", precio: 21400, stock: 7, anio: 2024, tipo: "Hatchback" },
  { marca: "Renault", modelo: "Sandero", precio: 15800, stock: 9, anio: 2023, tipo: "Hatchback" },
  { marca: "Seat", modelo: "Ibiza", precio: 20200, stock: 6, anio: 2024, tipo: "Hatchback" },
  { marca: "Audi", modelo: "A3 Sportback", precio: 39800, stock: 3, anio: 2025, tipo: "Hatchback" },
  { marca: "BMW", modelo: "118i", precio: 38200, stock: 4, anio: 2024, tipo: "Hatchback" },
  { marca: "Mercedes-Benz", modelo: "A200", precio: 42900, stock: 2, anio: 2025, tipo: "Hatchback" },
];

async function completarVehiculos(): Promise<void> {
  const vehiculosRef = collection(db, "vehiculos");
  const snapshotInicial = await getDocs(vehiculosRef);
  const existentes = new Set<string>();
  let sinMarca = 0;

  snapshotInicial.forEach((doc) => {
    const data = doc.data() as Partial<Vehiculo>;
    if (!data.marca) {
      sinMarca++;
    }
    if (data.marca && data.modelo) {
      existentes.add(`${data.marca.toLowerCase()}::${data.modelo.toLowerCase()}`);
    }
  });

  console.log(`Conteo inicial en "vehiculos": ${snapshotInicial.size} documentos.`);
  if (sinMarca > 0) {
    console.warn(`Advertencia: ${sinMarca} documentos no tienen el campo "marca".`);
  }

  let insertados = 0;
  for (const vehiculo of vehiculosAdicionales) {
    const clave = `${vehiculo.marca.toLowerCase()}::${vehiculo.modelo.toLowerCase()}`;
    if (existentes.has(clave)) {
      continue;
    }
    const docRef = await addDoc(vehiculosRef, vehiculo);
    existentes.add(clave);
    insertados++;
    console.log(
      `+ [${docRef.id}] ${vehiculo.marca} ${vehiculo.modelo} (${vehiculo.tipo}, ${vehiculo.anio}) - $${vehiculo.precio} | stock: ${vehiculo.stock}`
    );
  }

  const snapshotFinal = await getDocs(vehiculosRef);
  console.log(`Insertados: ${insertados} nuevos vehículos.`);
  console.log(`Conteo final en "vehiculos": ${snapshotFinal.size} documentos (>= 40 requerido).`);

  await terminate(db);
}

completarVehiculos().catch(async (error) => {
  console.error("Error al completar vehículos:", error);
  await terminate(db);
  process.exit(1);
});
