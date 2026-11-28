# Taller Práctico N° 8: Paginación Eficiente de Datos en Cloud Firestore (`vehiculos`)

Aplicación web en **React + TypeScript + Vite** conectada a **Cloud Firestore** (`vehiculos-b1b9d`) que implementa paginación real de **10 en 10 registros** sobre la colección `vehiculos` (49 documentos) utilizando cursores nativos de Firestore (`orderBy()`, `limit(10)`, `startAfter()` y `startAt()`).

---

## Objetivo y Restricción Técnica

- **Objetivo:** Consultar y mostrar el catálogo de vehículos de forma eficiente, descargando únicamente **10 documentos por página** desde Cloud Firestore.
- **Restricción técnica:** Está prohibido descargar la colección completa y paginar en el cliente con `slice()` o `filter()`. Toda la paginación se ejecuta directamente en Firestore mediante cursores (`QueryDocumentSnapshot`).

---

## Estructura del Proyecto

- `scripts/completarVehiculos.ts`: Script para verificar y completar la colección `vehiculos` hasta superar los 40 documentos (49 documentos con campo `marca` consistente).
- `src/services/paginacionVehiculosService.ts`: Servicio de paginación con `TAMANO_PAGINA = 10`, `obtenerPrimeraPaginaVehiculos()`, `obtenerSiguientePaginaVehiculos(ultimoDocumento)` y `obtenerPaginaDesdeCursor(cursorInicio)`.
- `src/components/VehiculoListaPaginada.tsx`: Componente UI que renderiza la cuadrícula de 10 tarjetas por página, el indicador `Página X · Registros Y–Z` y los controles `[← Anterior]` y `[Siguiente →]`.
- `src/App.tsx` y `src/App.css`: Integración de `VehiculoListaPaginada` dentro de la pestaña principal **`Todos`** con los tokens visuales de `DESIGN.md`.
- `Entregable/`: Capturas de pantalla de la paginación funcionando.

---

## Funcionamiento de la Paginación en Firestore

1. **Página 1 (`obtenerPrimeraPaginaVehiculos`):**
   ```ts
   query(collection(db, "vehiculos"), orderBy("marca", "asc"), limit(10))
   ```
   Retorna los primeros 10 documentos y guarda el último snapshot (`ultimoDocumento`) y el primero (`primerDocumento`).

2. **Avance (`[Siguiente →]`):**
   ```ts
   query(
     collection(db, "vehiculos"),
     orderBy("marca", "asc"),
     startAfter(ultimoDocumento),
     limit(10)
   )
   ```
   Continúa exactamente después del último documento de la página actual. El botón se deshabilita cuando no hay más páginas (`!hayMas` o menos de 10 resultados).

3. **Retroceso (`[← Anterior]`):**
   Se mantiene una pila de cursores de inicio (`cursoresInicio`) por cada página visitada para volver a páginas anteriores con `startAt(cursorInicio)` y `limit(10)` mediante consulta real a Firestore. El botón se deshabilita en la Página 1.

---

## Evidencias (Capturas de Pantalla)

### Página 1 (Registros 1–10)
![Página 1 - Registros 1 al 10](./Entregable/Paginacion1.PNG)

### Página 2 (Registros 11–20)
![Página 2 - Registros 11 al 20](./Entregable/Paginacion2.PNG)

---

## Scripts Disponibles

```bash
# Instalar dependencias
npm install

# Completar >= 40 documentos en Firestore
node --experimental-strip-types scripts/completarVehiculos.ts

# Iniciar servidor de desarrollo
npm run dev

# Verificar tipos y compilar para producción
npx tsc -b && npm run build
```
