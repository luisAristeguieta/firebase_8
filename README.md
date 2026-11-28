# 🚗 Taller Práctico N° 7: Consultas Compuestas e Índices

## 🎬 Video Entregable

- **Ver video en Google Drive:** [Video Entregable — Consultas Compuestas e Índices](https://drive.google.com/file/d/1F6wstMK9Lfirp9Ki2nEl-wBIosA6eWGa/view?usp=sharing)
- **Archivo con el enlace:** [`Entregable/video entregable.txt`](Entregable/video%20entregable.txt)

> Actividad práctica enfocada en el diseño de **consultas compuestas** (`where` + `orderBy` sobre múltiples campos) en **Cloud Firestore** para la colección `vehiculos` (proyecto `vehiculos-b1b9d`), la generación de **índices compuestos** a partir de los enlaces de error de Firestore y la visualización interactiva en una aplicación **React + TypeScript + Vite**.

---

## 🎯 Objetivo

1. Poblar la colección `vehiculos` en Cloud Firestore con al menos 20 documentos variados (`Sedan`, `SUV`, `Pickup`, `Hatchback`).
2. Implementar y ejecutar 4 consultas compuestas en TypeScript (`scripts/consultasVehiculos.ts`).
3. Capturar el error `"The query requires an index"`, crear los índices compuestos requeridos en Firebase Console y verificar la ejecución exitosa.
4. Exponer una interfaz web interactiva en React + TypeScript para probar las consultas sobre Firestore.

---

## 🗂️ Modelo de Datos en Firestore (`vehiculos`)

Cada documento de la colección `vehiculos` sigue la interfaz [`Vehiculo`](src/types/vehiculo.ts):

| Campo | Tipo | Descripción / Rango |
|---|---|---|
| `marca` | `string` | Marca del vehículo (ej. `Toyota`, `Honda`, `Hyundai`, `Kia`) |
| `modelo` | `string` | Modelo del vehículo (ej. `Corolla`, `RAV4`, `Tucson`, `Hilux`) |
| `precio` | `number` | Precio en USD (`15000` – `60000`) |
| `stock` | `number` | Unidades disponibles (`0` – `20`, incluye `stock === 0`) |
| `anio` | `number` | Año del modelo (`2020` – `2026`) |
| `tipo` | `string` | `"Sedan"` \| `"SUV"` \| `"Pickup"` \| `"Hatchback"` |

---

## 🔍 Consultas Compuestas Implementadas

1. **Consulta 1 (Disponibles por precio):**
   - Filtros y orden: `where("stock", ">", 0)` + `orderBy("precio", "asc")`
   - Índice compuesto: `precio (ASC)`, `stock (ASC)`
2. **Consulta 2 (SUV disponibles por precio):**
   - Filtros y orden: `where("tipo", "==", "SUV")` + `where("stock", ">", 0)` + `orderBy("precio", "asc")`
   - Índice compuesto: `tipo (ASC)`, `precio (ASC)`, `stock (ASC)`
3. **Consulta 3 (Rango de precio con stock):**
   - Filtros y orden: `where("precio", ">=", 20000)` + `where("precio", "<=", 40000)` + `where("stock", ">", 0)` + `orderBy("precio", "asc")`
   - Índice compuesto: comparte el índice de la Consulta 1 (`precio (ASC)`, `stock (ASC)`)
4. **Consulta 4 — Reto (Sedán recientes disponibles):**
   - Filtros y orden: `where("tipo", "==", "Sedan")` + `where("anio", ">=", 2023)` + `where("stock", ">", 0)` + `orderBy("anio", "desc")`
   - Índice compuesto: `tipo (ASC)`, `anio (DESC)`, `stock (DESC)`

---

## 📁 Estructura del Proyecto

```text
taller7-firebase-indice-consultas/
├── Entregable/
│   ├── 20 Documentos Consola.PNG        # Evidencia de documentos en Firebase Console
│   ├── consultasVehiculos.png           # Evidencia de ejecución de consultas compuestas
│   ├── generarVehiculos.png             # Evidencia de carga inicial de vehículos
│   ├── Indices.PNG                      # Evidencia de índices compuestos en estado Enabled
│   └── video entregable.txt             # Enlace al video en Google Drive
├── scripts/
│   ├── generarVehiculos.ts              # Script seed (24 vehículos en Firestore)
│   └── consultasVehiculos.ts            # Script de ejecución de las 4 consultas compuestas
├── src/
│   ├── services/
│   │   └── vehiculoService.ts           # Consultas compuestas consumidas desde la UI
│   ├── types/
│   │   └── vehiculo.ts                  # Modelo TypeScript (Vehiculo, VehiculoDoc)
│   ├── firebase.ts                      # Configuración Firebase (vehiculos-b1b9d) y export db
│   ├── App.tsx                          # Vista interactiva de vehículos y filtros
│   ├── App.css
│   ├── index.css                        # Tokens de diseño (DESIGN.md)
│   └── main.tsx
├── index.html
├── package.json
└── tsconfig.json
```

---

## 🛠️ Tecnologías

| Tecnología | Versión | Rol |
|---|---|---|
| React | 19.x | Librería de interfaz web |
| TypeScript | 6.x | Tipado estático en app y scripts |
| Vite | 8.x | Bundler y servidor de desarrollo |
| Firebase | 13.x | Cloud Firestore y consultas compuestas |
| Node.js | 24.x | Ejecución directa de scripts `.ts` |

---

## 🚀 Instalación y Ejecución

### 1. Instalar dependencias

```bash
npm install
```

### 2. Poblar la colección `vehiculos` en Firestore

```bash
node scripts/generarVehiculos.ts
```

### 3. Ejecutar las 4 consultas compuestas por consola

```bash
node scripts/consultasVehiculos.ts
```

### 4. Ejecutar la aplicación web en desarrollo y validar build

```bash
npx tsc -b
npm run dev
npm run build
```

---

## 📸 Capturas y Evidencias

### Script de generación de datos (`scripts/generarVehiculos.ts`)
![Generación de vehículos](Entregable/generarVehiculos.png)

### Colección `vehiculos` en Firebase Console (20+ documentos)
![Documentos en Firebase Console](Entregable/20%20Documentos%20Consola.PNG)

### Índices compuestos creados en Firebase Console (`Enabled`)
![Índices compuestos en Firebase Console](Entregable/Indices.PNG)

### Ejecución de las 4 consultas compuestas (`scripts/consultasVehiculos.ts`)
![Ejecución de consultas compuestas](Entregable/consultasVehiculos.png)
