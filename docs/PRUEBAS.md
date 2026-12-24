# Plan de pruebas — CuotaCurso

## Estrategia
| Nivel | Qué cubre | Cómo |
|---|---|---|
| Unitarias | Reglas y cálculos de `src/lib/` | `npm test` |
| Tipos | Todo el proyecto | `npx tsc --noEmit` |
| Datos | Migraciones y consultas | Instalación limpia y actualización sobre datos existentes |
| Manuales | Flujos en teléfono | Casos de abajo |
| Piloto | Uso real | Dos semanas con clientes |

Las pruebas unitarias actuales cubren la validación de formularios. Cada regla nueva suma la suya.

## Casos de la base
| ID | Pasos | Resultado esperado |
|---|---|---|
| CB-01 | Instalar y abrir por primera vez | Se crea la base y se ve la lista vacía |
| CB-02 | Guardar con un campo obligatorio vacío | Avisa qué falta y no guarda |
| CB-03 | Crear un registro y reiniciar la app | El registro sigue |
| CB-04 | Repetir CB-03 en modo avión | Funciona igual |
| CB-05 | Abrir el detalle y agregar un movimiento | El total se actualiza |

## Casos de la propuesta

> **Cubierto** con pruebas unitarias en `src/lib/__tests__/cuotas.test.ts` (RP-01, vencimientos, RP-05, RP-03 en el mensaje) y `src/lib/__tests__/rendicion.test.ts` (RP-02, RP-04, período, avisos), más un pase de capturas en web (teléfono y tablet).

### HU-01 Cuotas y deudores

**Pruebas unitarias sugeridas**
- Caso correcto: veo pagado y pendiente por familia.
- Caso borde: Se admiten pagos parciales sin superar el monto.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-01a | Con datos cargados, creo una cuota y marco pagos | Veo pagado y pendiente por familia |
| CP-01b | Forzar el caso borde | Se admiten pagos parciales sin superar el monto |
| CP-01c | Cerrar y abrir la app después de CP-01a | El resultado se conserva |
| CP-01d | Repetir en modo avión | Funciona igual |

### HU-02 Gastos con foto del respaldo

**Pruebas unitarias sugeridas**
- Caso correcto: la foto queda unida al gasto.
- Caso borde: Un gasto sin foto queda marcado sin respaldo.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-02a | Con datos cargados, registro un gasto y tomo la foto | La foto queda unida al gasto |
| CP-02b | Forzar el caso borde | Un gasto sin foto queda marcado sin respaldo |
| CP-02c | Cerrar y abrir la app después de CP-02a | El resultado se conserva |
| CP-02d | Repetir en modo avión | Funciona igual |

### HU-03 Estado por familia

**Pruebas unitarias sugeridas**
- Caso correcto: ve sus pagos y el saldo del grupo.
- Caso borde: No muestra las deudas de otras familias.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-03a | Con datos cargados, una familia abre su enlace | Ve sus pagos y el saldo del grupo |
| CP-03b | Forzar el caso borde | No muestra las deudas de otras familias |
| CP-03c | Cerrar y abrir la app después de CP-03a | El resultado se conserva |
| CP-03d | Repetir sin conexión y reconectar | No se pierde ni se duplica nada |

### HU-04 Informe en PDF

**Pruebas unitarias sugeridas**
- Caso correcto: muestra ingresos, gastos, saldo y deudores.
- Caso borde: El saldo cuadra con ingresos menos gastos.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-04a | Con datos cargados, genero el informe del período | Muestra ingresos, gastos, saldo y deudores |
| CP-04b | Forzar el caso borde | El saldo cuadra con ingresos menos gastos |
| CP-04c | Cerrar y abrir la app después de CP-04a | El resultado se conserva |
| CP-04d | Repetir en modo avión | Funciona igual |

### HU-05 Recordatorios

**Pruebas unitarias sugeridas**
- Caso correcto: recibo un aviso con los pendientes.
- Caso borde: Al pagar todos se cancela el aviso.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-05a | Con datos cargados, una cuota está por vencer | Recibo un aviso con los pendientes |
| CP-05b | Forzar el caso borde | Al pagar todos se cancela el aviso |
| CP-05c | Cerrar y abrir la app después de CP-05a | El resultado se conserva |
| CP-05d | Repetir en modo avión | Funciona igual |

## Permisos y errores
- [ ] Denegar cada permiso y comprobar que hay alternativa o explicación.
- [ ] Llenar 1.000 registros y revisar que las listas sigan fluidas.
- [ ] Actualizar desde la versión anterior sin perder datos.

## Lista antes de publicar
- [ ] Todos los casos en verde en un teléfono Android real.
- [ ] Respaldo y restauración probados.
- [ ] Textos revisados.

## Registro de ejecución
| Fecha | Versión | Teléfono | Casos fallidos | Notas |
|---|---|---|---|---|
| | | | | |
