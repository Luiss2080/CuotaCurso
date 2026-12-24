# Backlog de issues — CuotaCurso

> Lista para pasar a GitHub Issues. Se crea de una vez con [crear-issues.sh](crear-issues.sh).

## 1. Milestones

| Milestone | Días | Tareas | Horas |
|---|---|---|---|
| Fase 1 — Completar la base | 4 | 7 | 24 |
| Fase 2 — Núcleo de la propuesta | 11 | 16 | 67 |
| Fase 3 — Diferenciador | 5 | 10 | 30 |
| Fase 4 — Piloto y lanzamiento | 12 | 8 | 72 |

Total: **41 tareas**, ~193 horas.

## 2. Etiquetas

| Etiqueta | Uso |
|---|---|
| ui | Pantallas y componentes |
| datos | Tablas, consultas y migraciones |
| lógica | Reglas y cálculos |
| pruebas | Pruebas automáticas y manuales |
| integración | Servidor, cámara, PDF, compartir |
| tarea | Otras tareas |
| bug | Errores |
| mejora | Ideas para 1.1 |

## 3. Issues

### Fase 1 — Completar la base

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F1-T1` | **Hecho.** Instalar dependencias (npm install) y abrir la app en Expo Go | — | tarea | Alta | 1 |
| `F1-T2` | **Pendiente (verificado en web, falta teléfono).** Probar alta, lista y detalle en modo avión y anotar fallas | — | pruebas | Alta | 2 |
| `F1-T3` | **Hecho.** Revisar que la base se cree y migre sola en una instalación limpia | — | datos | Alta | 3 |
| `F1-T4` | **Hecho.** Editar registros reutilizando el formulario, con validación | — | ui | Alta | 7 |
| `F1-T5` | **Hecho.** Borrar registros con confirmación y borrado de sus datos relacionados | — | datos | Alta | 5 |
| `F1-T6` | **Hecho.** Pruebas de las funciones de edición y borrado | — | pruebas | Media | 4 |
| `F1-T7` | **Hecho.** Actualizar ESTADO.md y CHANGELOG | — | tarea | Baja | 2 |

### Fase 2 — Núcleo de la propuesta

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F2-T1` | **Hecho.** Cuotas y deudores: datos (cuotas(grupo_id, concepto, monto, vence), pagos(cuota_id, miembro_id, monto)) con migración y consultas | HU-01 | datos | Alta | 3.5 |
| `F2-T2` | **Hecho.** Cuotas y deudores: reglas en src/lib/ con pruebas, incluido el caso «Se admiten pagos parciales sin superar el monto» | HU-01 | lógica | Alta | 4.5 |
| `F2-T3` | **Hecho.** Cuotas y deudores: pantalla (Cuotas y lista de deudores) | HU-01 | ui | Alta | 6.5 |
| `F2-T4` | **Hecho.** Cuotas y deudores: estados vacíos, carga y errores con mensajes en español | HU-01 | ui | Media | 2 |
| `F2-T5` | **Pendiente (verificado en web, falta teléfono).** Cuotas y deudores: verificación manual de HU-01 en un teléfono y CHANGELOG | HU-01 | pruebas | Media | 2 |
| `F2-T6` | **Hecho.** Gastos con foto del respaldo: datos (gastos(foto_uri)) con migración y consultas | HU-02 | datos | Alta | 3.5 |
| `F2-T7` | **Hecho.** Gastos con foto del respaldo: reglas en src/lib/ con pruebas, incluido el caso «Un gasto sin foto queda marcado sin respaldo» | HU-02 | lógica | Alta | 4.5 |
| `F2-T8` | **Hecho.** Gastos con foto del respaldo: pantalla (Gasto con cámara y visor) | HU-02 | ui | Alta | 6.5 |
| `F2-T9` | **Hecho.** Gastos con foto del respaldo: estados vacíos, carga y errores con mensajes en español | HU-02 | ui | Media | 2 |
| `F2-T10` | **Pendiente (verificado en web, falta teléfono).** Gastos con foto del respaldo: verificación manual de HU-02 en un teléfono y CHANGELOG | HU-02 | pruebas | Media | 2 |
| `F2-T11` | **Hecho.** Estado por familia: datos (miembros(token)) con migración y consultas | HU-03 | datos | Alta | 6 |
| `F2-T12` | **Hecho.** Estado por familia: reglas en src/lib/ con pruebas, incluido el caso «No muestra las deudas de otras familias» | HU-03 | lógica | Alta | 7.5 |
| `F2-T13` | **Hecho.** Estado por familia: pantalla (Página de consulta por familia) | HU-03 | ui | Alta | 7.5 |
| `F2-T14` | **Parcial (cuenta de familia y token; sin servidor).** Estado por familia: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) | HU-03 | integración | Alta | 4.5 |
| `F2-T15` | **Hecho.** Estado por familia: estados vacíos, carga y errores con mensajes en español | HU-03 | ui | Media | 3 |
| `F2-T16` | **Pendiente (verificado en web, falta teléfono).** Estado por familia: verificación manual de HU-03 en un teléfono y CHANGELOG | HU-03 | pruebas | Media | 1.5 |

### Fase 3 — Diferenciador

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F3-T1` | **Hecho.** Informe en PDF: datos (consulta sobre pagos y gastos) con migración y consultas | HU-04 | datos | Alta | 3.5 |
| `F3-T2` | **Hecho.** Informe en PDF: reglas en src/lib/ con pruebas, incluido el caso «El saldo cuadra con ingresos menos gastos» | HU-04 | lógica | Alta | 4.5 |
| `F3-T3` | **Hecho.** Informe en PDF: pantalla (Selector de período y compartir) | HU-04 | ui | Alta | 6.5 |
| `F3-T4` | **Hecho.** Informe en PDF: estados vacíos, carga y errores con mensajes en español | HU-04 | ui | Media | 2 |
| `F3-T5` | **Pendiente (verificado en web, falta teléfono).** Informe en PDF: verificación manual de HU-04 en un teléfono y CHANGELOG | HU-04 | pruebas | Media | 2 |
| `F3-T6` | **Hecho.** Recordatorios: datos (cuotas(aviso_id)) con migración y consultas | HU-05 | datos | Alta | 2.5 |
| `F3-T7` | **Hecho.** Recordatorios: reglas en src/lib/ con pruebas, incluido el caso «Al pagar todos se cancela el aviso» | HU-05 | lógica | Alta | 3 |
| `F3-T8` | **Hecho.** Recordatorios: pantalla (Ajuste de días de aviso) | HU-05 | ui | Alta | 4 |
| `F3-T9` | **Hecho.** Recordatorios: estados vacíos, carga y errores con mensajes en español | HU-05 | ui | Media | 1 |
| `F3-T10` | **Pendiente (verificado en web, falta teléfono).** Recordatorios: verificación manual de HU-05 en un teléfono y CHANGELOG | HU-05 | pruebas | Media | 1 |

### Fase 4 — Piloto y lanzamiento

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F4-T1` | **Hecho.** Preparar datos de ejemplo y guía de uso de una página | — | tarea | Media | 4 |
| `F4-T2` | **Hecho.** Respaldo y restauración de la base antes de entregar la app a un cliente | — | datos | Alta | 8 |
| `F4-T3` | **Pendiente.** Generar el APK (configurar EAS o compilación local) | — | tarea | Alta | 6 |
| `F4-T4` | **Pendiente.** Instalar en 1 a 3 clientes piloto y explicar el uso | — | tarea | Alta | 8 |
| `F4-T5` | **Pendiente.** Seguimiento semanal durante dos semanas y registro de problemas | — | pruebas | Alta | 20 |
| `F4-T6` | **Pendiente.** Corregir los errores del piloto | — | tarea | Alta | 18 |
| `F4-T7` | **Hecho.** Íconos, nombre, textos y capturas para el README | — | ui | Media | 5 |
| `F4-T8` | **Pendiente.** Publicar el release v1.0.0 y anotar precio acordado | — | tarea | Alta | 3 |

## 4. Trazabilidad

| Historia | Función | Tareas |
|---|---|---|
| HU-01 | Cuotas y deudores | F2-T1, F2-T2, F2-T3, F2-T4, F2-T5 |
| HU-02 | Gastos con foto del respaldo | F2-T6, F2-T7, F2-T8, F2-T9, F2-T10 |
| HU-03 | Estado por familia | F2-T11, F2-T12, F2-T13, F2-T14, F2-T15, F2-T16 |
| HU-04 | Informe en PDF | F3-T1, F3-T2, F3-T3, F3-T4, F3-T5 |
| HU-05 | Recordatorios | F3-T6, F3-T7, F3-T8, F3-T9, F3-T10 |
