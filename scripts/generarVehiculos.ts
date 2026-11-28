import { addDoc, collection, terminate } from "firebase/firestore";
import { db } from "../src/firebase.ts";
import type { Vehiculo } from "../src/types/vehiculo.ts";

const vehiculosMuestra: Vehiculo[] = [
  // Sedans (2020-2026, varios en >= 2023 con stock > 0 y algunos sin stock)
  { marca: "Toyota", modelo: "Corolla", precio: 24500, stock: 8, anio: 2024, tipo: "Sedan" },
  { marca: "Honda", modelo: "Civic", precio: 27900, stock: 5, anio: 2025, tipo: "Sedan" },
  { marca: "Mazda", modelo: "Mazda3 Sedan", precio: 25800, stock: 0, anio: 2024, tipo: "Sedan" },
  { marca: "Hyundai", modelo: "Elantra", precio: 21500, stock: 12, anio: 2023, tipo: "Sedan" },
  { marca: "Kia", modelo: "K3", precio: 19800, stock: 9, anio: 2026, tipo: "Sedan" },
  { marca: "Nissan", modelo: "Sentra", precio: 22300, stock: 4, anio: 2021, tipo: "Sedan" },
  { marca: "BMW", modelo: "320i", precio: 48500, stock: 2, anio: 2025, tipo: "Sedan" },

  // SUVs (varios precios y stock, incluyendo stock === 0)
  { marca: "Toyota", modelo: "RAV4", precio: 36500, stock: 6, anio: 2024, tipo: "SUV" },
  { marca: "Honda", modelo: "CR-V", precio: 38900, stock: 3, anio: 2025, tipo: "SUV" },
  { marca: "Mazda", modelo: "CX-5", precio: 33400, stock: 0, anio: 2023, tipo: "SUV" },
  { marca: "Hyundai", modelo: "Tucson", precio: 31200, stock: 10, anio: 2024, tipo: "SUV" },
  { marca: "Kia", modelo: "Sportage", precio: 32800, stock: 7, anio: 2026, tipo: "SUV" },
  { marca: "Ford", modelo: "Bronco Sport", precio: 41900, stock: 4, anio: 2022, tipo: "SUV" },
  { marca: "Volvo", modelo: "XC60", precio: 58900, stock: 2, anio: 2025, tipo: "SUV" },

  // Pickups
  { marca: "Toyota", modelo: "Hilux", precio: 42500, stock: 5, anio: 2024, tipo: "Pickup" },
  { marca: "Ford", modelo: "Ranger", precio: 45800, stock: 0, anio: 2023, tipo: "Pickup" },
  { marca: "Chevrolet", modelo: "Colorado", precio: 39500, stock: 6, anio: 2025, tipo: "Pickup" },
  { marca: "Nissan", modelo: "Frontier", precio: 34900, stock: 11, anio: 2022, tipo: "Pickup" },
  { marca: "RAM", modelo: "1500", precio: 59500, stock: 1, anio: 2026, tipo: "Pickup" },

  // Hatchbacks
  { marca: "Volkswagen", modelo: "Polo", precio: 17500, stock: 15, anio: 2023, tipo: "Hatchback" },
  { marca: "Suzuki", modelo: "Swift", precio: 15400, stock: 20, anio: 2024, tipo: "Hatchback" },
  { marca: "Mazda", modelo: "Mazda2", precio: 18900, stock: 0, anio: 2020, tipo: "Hatchback" },
  { marca: "Toyota", modelo: "Yaris", precio: 19200, stock: 14, anio: 2025, tipo: "Hatchback" },
  { marca: "Mini", modelo: "Cooper", precio: 35600, stock: 3, anio: 2024, tipo: "Hatchback" },
];

async function generarVehiculos(): Promise<void> {
  const vehiculosRef = collection(db, "vehiculos");
  console.log(`Insertando ${vehiculosMuestra.length} vehículos en Firestore...`);

  for (const vehiculo of vehiculosMuestra) {
    const docRef = await addDoc(vehiculosRef, vehiculo);
    console.log(
      `+ [${docRef.id}] ${vehiculo.marca} ${vehiculo.modelo} (${vehiculo.tipo}, ${vehiculo.anio}) - $${vehiculo.precio} | stock: ${vehiculo.stock}`
    );
  }

  console.log(`Proceso completado: ${vehiculosMuestra.length} vehículos creados en la colección "vehiculos".`);
  await terminate(db);
}

generarVehiculos().catch(async (error) => {
  console.error("Error al generar vehículos:", error);
  await terminate(db);
  process.exit(1);
});
