# Especificación de la propuesta — CuotaCurso

> Documento vivo. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## 1. Resumen
**Propuesta de valor:** Rendición transparente: cada gasto con foto y cada familia ve su estado.

**Cliente objetivo:** Cursos, promociones y juntas vecinales. **Usuario principal:** tesorero.

**Problema (por validar):** hoy no pueden saber quién debe y cuánto; ni rendir cuentas con pruebas; ni que cada familia consulte sola, o lo hacen a mano.

## 2. Alcance
### Incluido
- Cuotas y deudores
- Gastos con foto del respaldo
- Estado por familia (requiere servidor)
- Informe en PDF
- Recordatorios

### Fuera de la 1.0
- Facturación fiscal.
- Cobros dentro de la app.
- Publicación en App Store.

## 3. Reglas de negocio
- **RP-01** Se admiten pagos parciales sin superar el monto.
- **RP-02** Un gasto sin foto queda marcado sin respaldo.
- **RP-03** No muestra las deudas de otras familias.
- **RP-04** El saldo cuadra con ingresos menos gastos.
- **RP-05** Al pagar todos se cancela el aviso.

## 4. Historias de usuario y criterios de aceptación

### HU-01 — Cuotas y deudores
**Como** tesorero **quiero** cuotas y deudores **para** saber quién debe y cuánto.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando creo una cuota y marco pagos, entonces veo pagado y pendiente por familia.
- [ ] Caso borde: Se admiten pagos parciales sin superar el monto.

### HU-02 — Gastos con foto del respaldo
**Como** tesorero **quiero** gastos con foto del respaldo **para** rendir cuentas con pruebas.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando registro un gasto y tomo la foto, entonces la foto queda unida al gasto.
- [ ] Caso borde: Un gasto sin foto queda marcado sin respaldo.

### HU-03 — Estado por familia
**Como** tesorero **quiero** estado por familia **para** que cada familia consulte sola.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 5 días.

- [ ] Dado que uso la app, cuando una familia abre su enlace, entonces ve sus pagos y el saldo del grupo.
- [ ] Caso borde: No muestra las deudas de otras familias.

### HU-04 — Informe en PDF
**Como** tesorero **quiero** informe en PDF **para** presentar la rendición en la reunión.

**Fase:** 3 — Diferenciador. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando genero el informe del período, entonces muestra ingresos, gastos, saldo y deudores.
- [ ] Caso borde: El saldo cuadra con ingresos menos gastos.

### HU-05 — Recordatorios
**Como** tesorero **quiero** recordatorios **para** cobrar a tiempo.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [ ] Dado que uso la app, cuando una cuota está por vencer, entonces recibo un aviso con los pendientes.
- [ ] Caso borde: Al pagar todos se cancela el aviso.

## 5. Pantallas
| Historia | Pantalla |
|---|---|
| HU-01 | Cuotas y lista de deudores |
| HU-02 | Gasto con cámara y visor |
| HU-03 | Página de consulta por familia |
| HU-04 | Selector de período y compartir |
| HU-05 | Ajuste de días de aviso |

## 6. Datos sugeridos
Se agregan como migraciones nuevas sobre `src/db/schema.ts`; revisá las tablas existentes antes de crear otra con el mismo nombre.

| Historia | Tablas y campos |
|---|---|
| HU-01 | `cuotas(grupo_id, concepto, monto, vence), pagos(cuota_id, miembro_id, monto)` |
| HU-02 | `gastos(foto_uri)` |
| HU-03 | `miembros(token)` |
| HU-04 | `consulta sobre pagos y gastos` |
| HU-05 | `cuotas(aviso_id)` |

## 7. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español y montos en bolivianos.
- Acciones destructivas con confirmación.
- Listas fluidas con al menos 1.000 registros.

## 8. Servidor
- Estado por familia: ve sus pagos y el saldo del grupo.

Todavía no está elegido; anotá aquí la decisión antes de la fase que lo use.

## 9. Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## 10. Riesgos
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| El servidor agrega costo y mantenimiento | Validar la app sin conexión primero y elegir un plan gratuito para el piloto |
| Un enlace compartido expone datos | Tokens largos, con vencimiento y sin datos de terceros |

## 11. Criterios para lanzar
- [ ] Todas las historias aceptadas.
- [ ] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.
