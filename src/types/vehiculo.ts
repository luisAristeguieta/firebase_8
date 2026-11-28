export type TipoVehiculo = "Sedan" | "SUV" | "Pickup" | "Hatchback";

export interface Vehiculo {
  marca: string;
  modelo: string;
  precio: number;
  stock: number;
  anio: number;
  tipo: TipoVehiculo;
}

export interface VehiculoDoc extends Vehiculo {
  id: string;
}
