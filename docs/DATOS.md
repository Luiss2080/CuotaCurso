# Modelo de datos — CuotaCurso

Base SQLite local (expo-sqlite). La parte 1 describe **las tablas que ya existen en el código**; la parte 2, los **cambios propuestos** para la propuesta.

## Convenciones
- Claves `id INTEGER PRIMARY KEY AUTOINCREMENT`; referencias `<entidad>_id`.
- Fechas como texto ISO 8601. Importes como `REAL`, redondeados a 2 decimales al calcular.
- Las migraciones van en `src/db/schema.ts`: se agrega una al final y **nunca se edita una publicada**.
- Activar `PRAGMA foreign_keys = ON` y usar transacciones cuando se escriben varias tablas.
- Consultas siempre con parámetros, sin concatenar texto del usuario.

## 1. Tablas actuales

### `grupos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| nombre | TEXT | Texto |
| cuota | TEXT | Texto |
| periodo | TEXT | Texto |

### `miembros`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| grupo_id | INTEGER | Referencia a la tabla relacionada |
| nombre | TEXT | Texto |
| telefono | TEXT | Teléfono con código de país para WhatsApp |

### `cuotas`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| miembro_id | INTEGER | Referencia a la tabla relacionada |
| periodo | TEXT | Texto |
| monto | REAL | Importe en Bs, mayor o igual a 0 |
| fecha | TEXT | Fecha en formato ISO 8601 |
| pagada | TEXT | Texto |

### `gastos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| grupo_id | INTEGER | Referencia a la tabla relacionada |
| concepto | TEXT | Texto |
| monto | REAL | Importe en Bs, mayor o igual a 0 |
| fecha | TEXT | Fecha en formato ISO 8601 |

## 2. Cambios propuestos

> **Aplicado** en la migración v2 de `src/db/schema.ts`. La tabla `cuotas` de la v1 no tenía uso, así que se reemplaza (DROP y CREATE) por `cuotas(grupo_id, concepto, monto, vence, aviso_id, nota, cerrada)`; además se agregan `pagos`, `ajustes`, `avisos_leidos`, `reclamos` y columnas en `grupos`, `miembros` y `gastos` (incluida `gastos.foto_uri`). Las cuentas viven en otra base (`cuotacurso-cuentas.db`).

El SQL es una guía. Antes de aplicarlo, compáralo con las tablas actuales: si un concepto ya existe con otro nombre, reutilízalo en lugar de duplicarlo, y define las referencias y valores por defecto.

### HU-01 Cuotas y deudores

Columnas nuevas en `cuotas`:

```sql
ALTER TABLE cuotas ADD COLUMN grupo_id INTEGER;
ALTER TABLE cuotas ADD COLUMN concepto TEXT;
ALTER TABLE cuotas ADD COLUMN vence TEXT;
```

- `grupo_id`: referencia a la tabla relacionada.
- `concepto`: texto.
- `vence`: fecha en formato iso 8601.

Tabla nueva `pagos`:

```sql
CREATE TABLE pagos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cuota_id INTEGER,
  miembro_id INTEGER,
  monto REAL
);
```

- `cuota_id`: referencia a la tabla relacionada.
- `miembro_id`: referencia a la tabla relacionada.
- `monto`: importe en bs, mayor o igual a 0.

Regla a respetar: Se admiten pagos parciales sin superar el monto.

### HU-02 Gastos con foto del respaldo

Columnas nuevas en `gastos`:

```sql
ALTER TABLE gastos ADD COLUMN foto_uri TEXT;
```

- `foto_uri`: ruta local del archivo.

Regla a respetar: Un gasto sin foto queda marcado sin respaldo.

### HU-03 Estado por familia

Columnas nuevas en `miembros`:

```sql
ALTER TABLE miembros ADD COLUMN token TEXT;
```

- `token`: identificador aleatorio largo para enlaces.

Regla a respetar: No muestra las deudas de otras familias.

### HU-04 Informe en PDF

No agrega tablas: se resuelve con una consulta sobre pagos y gastos.

### HU-05 Recordatorios

Columnas nuevas en `cuotas`:

```sql
ALTER TABLE cuotas ADD COLUMN aviso_id INTEGER;
```

- `aviso_id`: referencia a la tabla relacionada.

Regla a respetar: Al pagar todos se cancela el aviso.

## 3. Integridad y validaciones
- RP-01: Se admiten pagos parciales sin superar el monto. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-02: Un gasto sin foto queda marcado sin respaldo. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-03: No muestra las deudas de otras familias. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-04: El saldo cuadra con ingresos menos gastos. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-05: Al pagar todos se cancela el aviso. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.

## 4. Índices recomendados
- Un índice por cada columna `_id` usada en listados.
- Un índice por las fechas que se filtran.

## 5. Respaldo y privacidad
- Exportar todas las tablas a un archivo con fecha y permitir restaurarlo en una instalación limpia.
- No guardar datos que ninguna pantalla use.
- Borrar un registro borra también sus fotos y archivos.
