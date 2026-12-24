# Especificación — CuotaCurso

> Documento vivo. Si una decisión cambia, se actualiza acá primero y después en el código.

## 1. Resumen

**Propuesta de valor:** Rendición transparente: cada gasto con foto y cada familia ve su estado.

**Cliente objetivo:** Cursos, promociones y juntas vecinales. **Usuario principal:** tesorero.

**Problema (por validar con entrevistas):** hoy se resuelve con cuaderno, planillas o mensajes sueltos, y cuesta:
- Saber quién debe y cuánto.
- Rendir cuentas con pruebas.
- Que cada familia consulte sola.
- Presentar la rendición en la reunión.
- Cobrar a tiempo.

**Métricas de éxito**
- Cargar un registro nuevo en menos de 1 minuto.
- Encontrar un registro existente en menos de 10 segundos.
- Al menos un cliente del piloto acepta pagar después de dos semanas de uso.

## 2. Alcance

### Ya programado
- Lista principal: ver registros y abrir uno.
- Alta: cargar un registro nuevo con validación.
- Detalle: ver el registro, sus movimientos y el total.

### Incluido en la 1.0
- Editar y borrar registros.
- Cuotas y deudores.
- Gastos con foto del respaldo.
- Estado por familia (requiere servidor).
- Informe en PDF.
- Recordatorios.
- Respaldo y restauración de la base.

### Fuera de la 1.0
- Facturación fiscal.
- Cobros o pagos en línea dentro de la app.
- Publicación en App Store.
- Varios negocios en una misma instalación.

## 3. Reglas de negocio

### Generales
- **RB-01** Ningún registro se guarda sin sus campos obligatorios.
- **RB-02** Los montos son números mayores o iguales a cero, en bolivianos.
- **RB-03** Las fechas se guardan en formato ISO y se muestran en formato local.
- **RB-04** Toda acción que borra o anula pide confirmación.
- **RB-05** Los totales y saldos se calculan desde los movimientos; no se escriben a mano.

### De la propuesta
- **RP-01** Se admiten pagos parciales sin superar el monto.
- **RP-02** Un gasto sin foto queda marcado sin respaldo.
- **RP-03** No muestra las deudas de otras familias.
- **RP-04** El saldo cuadra con ingresos menos gastos.
- **RP-05** Al pagar todos se cancela el aviso.

## 4. Historias de usuario y criterios de aceptación

Formato: **Dado** un contexto, **Cuando** el usuario hace algo, **Entonces** pasa algo verificable.

### HU-01 — Cuotas y deudores

**Como** tesorero **quiero** cuotas y deudores **para** saber quién debe y cuánto.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando creo una cuota y marco pagos, entonces veo pagado y pendiente por familia.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-01, entonces la app lo impide o lo avisa: «Se admiten pagos parciales sin superar el monto».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-02 — Gastos con foto del respaldo

**Como** tesorero **quiero** gastos con foto del respaldo **para** rendir cuentas con pruebas.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando registro un gasto y tomo la foto, entonces la foto queda unida al gasto.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-02, entonces la app lo impide o lo avisa: «Un gasto sin foto queda marcado sin respaldo».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-03 — Estado por familia

**Como** tesorero **quiero** estado por familia **para** que cada familia consulte sola.

**Fase:** ver [PLANNING.md](PLANNING.md). **Requiere servidor.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando una familia abre su enlace, entonces ve sus pagos y el saldo del grupo.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-03, entonces la app lo impide o lo avisa: «No muestra las deudas de otras familias».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-04 — Informe en PDF

**Como** tesorero **quiero** informe en PDF **para** presentar la rendición en la reunión.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando genero el informe del período, entonces muestra ingresos, gastos, saldo y deudores.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-04, entonces la app lo impide o lo avisa: «El saldo cuadra con ingresos menos gastos».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-05 — Recordatorios

**Como** tesorero **quiero** recordatorios **para** cobrar a tiempo.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando una cuota está por vencer, entonces recibo un aviso con los pendientes.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-05, entonces la app lo impide o lo avisa: «Al pagar todos se cancela el aviso».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

## 5. Pantallas y navegación
- `app/index.tsx` — Lista principal.
- `app/nuevo.tsx` — Alta.
- `app/detalle/[id].tsx` — Detalle.
- HU-01: Cuotas y lista de deudores.
- HU-02: Gasto con cámara y visor.
- HU-03: Página de consulta por familia.
- HU-04: Selector de período y compartir.
- HU-05: Ajuste de días de aviso.

Detalle en [PANTALLAS.md](PANTALLAS.md).

## 6. Modelo de datos
Tablas actuales: `grupos`, `miembros`, `cuotas`, `gastos`. Cambios previstos y SQL en [DATOS.md](DATOS.md).

## 7. Casos borde a contemplar
- Base vacía en el primer uso.
- Nombres repetidos, textos muy largos y caracteres especiales.
- Permiso de cámara, ubicación o avisos denegado.
- La app se cierra en medio de un guardado.
- Cambio de fecha o zona horaria del teléfono.
- Se admiten pagos parciales sin superar el monto.
- Un gasto sin foto queda marcado sin respaldo.
- No muestra las deudas de otras familias.
- El saldo cuadra con ingresos menos gastos.
- Al pagar todos se cancela el aviso.

## 8. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español.
- Listas fluidas con 1.000 registros.
- Botones táctiles de al menos 44 puntos y buen contraste.
- Datos personales mínimos y borrables.

### Capacidades que usa
| Módulo | Para qué |
|---|---|
| expo-sqlite | Datos locales |
| expo-print | Generar PDF |
| expo-sharing | Compartir archivos |
| expo-camera | Fotos y lectura de códigos |
| expo-notifications | Avisos locales |

## 9. Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| El problema no es lo bastante importante | Entrevistar antes de construir |
| Cargar datos a mano cansa | Medir el tiempo de carga en el piloto |
| Se pierde o daña el teléfono | Respaldo y restauración |
| Permiso denegado | Alternativa manual en cada función |
| Costo y caídas del servidor | La app sigue registrando sin conexión y reintenta |

## 10. Criterios para lanzar la 1.0.0
- [x] Todas las historias aceptadas (HU-03 con cuenta de familia en el teléfono; el enlace web queda pendiente).
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] APK probado en un teléfono limpio y en modo avión.
- [x] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.

## 11. Glosario
- **grupos**: tabla con nombre, cuota, periodo.
- **miembros**: tabla con grupo id, nombre, telefono.
- **cuotas**: tabla con miembro id, periodo, monto, fecha, pagada.
- **gastos**: tabla con grupo id, concepto, monto, fecha.

## 12. Mensajes estándar
| Situación | Mensaje |
|---|---|
| Guardado | Guardado correctamente. |
| Error al guardar | No se pudo guardar. Intenta de nuevo. |
| Campo vacío | Completa este campo. |
| Lista vacía | Todavía no hay registros. |
| Confirmar borrado | ¿Seguro que quieres borrarlo? Esta acción no se puede deshacer. |
| RP-01 | Se admiten pagos parciales sin superar el monto. |
| RP-02 | Un gasto sin foto queda marcado sin respaldo. |
| RP-03 | No muestra las deudas de otras familias. |
| RP-04 | El saldo cuadra con ingresos menos gastos. |
| RP-05 | Al pagar todos se cancela el aviso. |

## 13. Trazabilidad
| Historia | Regla | Pantalla | Datos |
|---|---|---|---|
| HU-01 | RP-01 | Cuotas y lista de deudores | cuotas(grupo_id, concepto, monto, vence), pagos(cuota_id, miembro_id, monto) |
| HU-02 | RP-02 | Gasto con cámara y visor | gastos(foto_uri) |
| HU-03 | RP-03 | Página de consulta por familia | miembros(token) |
| HU-04 | RP-04 | Selector de período y compartir | consulta sobre pagos y gastos |
| HU-05 | RP-05 | Ajuste de días de aviso | cuotas(aviso_id) |

## 14. Documentos relacionados
[PROPUESTA.md](PROPUESTA.md) · [PLANNING.md](PLANNING.md) · [ROADMAP.md](ROADMAP.md) · [BACKLOG.md](BACKLOG.md) · [DATOS.md](DATOS.md) · [PANTALLAS.md](PANTALLAS.md) · [PRUEBAS.md](PRUEBAS.md) · [ARQUITECTURA.md](ARQUITECTURA.md)
