# Pantallas — CuotaCurso

## Mapa de navegación
```
app/index.tsx  (Lista principal)
├── app/nuevo.tsx  (Alta)
├── app/detalle/[id].tsx  (Detalle)
├── app/cuotas-y-deudores.tsx  (HU-01, propuesta)
├── app/gastos-foto-respaldo.tsx  (HU-02, propuesta)
├── app/estado-familia.tsx  (HU-03, propuesta)
├── app/informe-en-pdf.tsx  (HU-04, propuesta)
└── app/recordatorios.tsx  (HU-05, propuesta)
```
Las rutas marcadas como propuesta son sugeridas; algunas pueden quedar como sección del detalle.

## Elementos comunes
- Encabezado con título y botón volver.
- Botón principal abajo, visible con el teclado cerrado.
- Estado **cargando**, estado **vacío** con la acción para empezar y estado **error** con «Reintentar».
- Confirmación antes de borrar o anular.

> **Hecho.** Las pantallas de la propuesta quedaron en: HU-01 `app/colecta.tsx`, `app/colecta/[id].tsx`, `app/pago.tsx`, `app/morosos.tsx`; HU-02 `app/gasto.tsx`, `app/gastos.tsx`; HU-03 `app/index.tsx` (rol familia) y `app/miembro/[id].tsx`; HU-04 `app/informe.tsx`; HU-05 `app/recordatorios.tsx` y `app/avisos.tsx`. Editar, borrar y buscar ya existen en grupos, familias, colectas, pagos y gastos.

## Pantallas ya programadas

### Lista principal — `app/index.tsx`
- **Objetivo:** Ver registros y abrir uno.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Alta — `app/nuevo.tsx`
- **Objetivo:** Cargar un registro nuevo con validación.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Detalle — `app/detalle/[id].tsx`
- **Objetivo:** Ver el registro, sus movimientos y el total.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

## Pantallas de la propuesta

### HU-01 Cuotas y deudores — `app/cuotas-y-deudores.tsx`

**Qué muestra:** Cuotas y lista de deudores.

**Objetivo:** saber quién debe y cuánto.

```
┌──────────────────────────────┐
│ ← Cuotas y deudores          │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** creo una cuota y marco pagos → veo pagado y pendiente por familia.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Se admiten pagos parciales sin superar el monto.» |

### HU-02 Gastos con foto del respaldo — `app/gastos-foto-respaldo.tsx`

**Qué muestra:** Gasto con cámara y visor.

**Objetivo:** rendir cuentas con pruebas.

```
┌──────────────────────────────┐
│ ← Gastos con foto del respal │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** registro un gasto y tomo la foto → la foto queda unida al gasto.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un gasto sin foto queda marcado sin respaldo.» |

### HU-03 Estado por familia — `app/estado-familia.tsx`

**Qué muestra:** Página de consulta por familia.

**Objetivo:** que cada familia consulte sola.

```
┌──────────────────────────────┐
│ ← Estado por familia         │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** una familia abre su enlace → ve sus pagos y el saldo del grupo.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «No muestra las deudas de otras familias.» |
| Sin conexión | «Sin conexión. Se enviará cuando vuelva internet.» |

### HU-04 Informe en PDF — `app/informe-en-pdf.tsx`

**Qué muestra:** Selector de período y compartir.

**Objetivo:** presentar la rendición en la reunión.

```
┌──────────────────────────────┐
│ ← Informe en PDF             │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** genero el informe del período → muestra ingresos, gastos, saldo y deudores.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «El saldo cuadra con ingresos menos gastos.» |

### HU-05 Recordatorios — `app/recordatorios.tsx`

**Qué muestra:** Ajuste de días de aviso.

**Objetivo:** cobrar a tiempo.

```
┌──────────────────────────────┐
│ ← Recordatorios              │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** una cuota está por vencer → recibo un aviso con los pendientes.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Al pagar todos se cancela el aviso.» |

