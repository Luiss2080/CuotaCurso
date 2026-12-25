# Auditoría — CuotaCurso

Revisión de la versión completa (diciembre de 2026) contra el estilo CrucePass y los documentos del proyecto.

## Hallazgos

| # | Hallazgo | Severidad | Estado | Dónde |
|---|---|---|---|---|
| 1 | La base original solo tenía lista, alta y detalle genéricos (sin cuotas reales, pagos ni fotos) | Alta | Corregido: dominio completo con migración v2 | `src/db/schema.ts` |
| 2 | Tabla `cuotas` de la v1 sin columnas de grupo ni concepto | Media | Corregido: se reemplaza en la v2 (no tenía uso) | `src/db/schema.ts` |
| 3 | Sin cuentas ni roles: cualquiera con el teléfono veía todo | Alta | Corregido: login con hash y sal, límite de intentos, roles tesorero, colaborador y familia | `src/auth.tsx`, `src/lib/roles.ts`, `src/lib/intentos.ts` |
| 4 | Sin respaldo de datos | Alta | Corregido: exportar e importar con expo-document-picker | `app/respaldo.tsx`, `src/lib/respaldo.ts` |
| 5 | Pago por encima de lo que falta (RP-01) | Alta | Corregido: validación en la lógica y dentro de la transacción | `src/lib/cuotas.ts`, `src/db/cuotas.ts` |
| 6 | Editar el monto de una colecta por debajo de lo ya pagado | Media | Corregido: se rechaza con mensaje | `src/db/cuotas.ts` (`guardarCuota`) |
| 7 | Botón de favorito anidado dentro del botón de la tarjeta (error de HTML en web) | Baja | Corregido | `app/grupos.tsx` |
| 8 | La ficha de la familia vista por el tesorero hablaba en segunda persona | Baja | Corregido: prop `propio` | `src/components/familia/EstadoFamilia.tsx` |
| 9 | `setState` sincrónico dentro de efectos en Registrar pago (lint) | Baja | Corregido | `app/pago.tsx` |
| 10 | Mensajes estándar con voseo en la SPEC | Baja | Corregido: textos con «tú» | `docs/SPEC.md` |
| 11 | Imagen de bienvenida con un símbolo parecido a una marca real de PDF | Baja | Corregido: reemplazado por una marca de verificación | `assets/images/bienvenida/bienvenida-rendicion.png` |
| 12 | `onInit` de SQLiteProvider inestable podía reabrir la base | Media | Corregido: `useCallback` por espacio | `app/_layout.tsx` |
| 13 | Enlace web por familia (HU-03 en la propuesta) necesita servidor | Media | Pendiente: se cubre con cuenta de familia en el teléfono y token por familia | `src/db/miembros.ts` |
| 14 | Falta prueba en teléfono real y APK | Media | Pendiente (regla del proyecto: sin Gradle ni prebuild en esta etapa) | — |

## Cumplimiento de documentos

| Documento | Ítem | Estado | Dónde en el código |
|---|---|---|---|
| SPEC | HU-01 Cuotas y deudores: creo una cuota, marco pagos, veo pagado y pendiente por familia | Hecho | `app/colecta.tsx`, `app/colecta/[id].tsx`, `app/pago.tsx` |
| SPEC | HU-02 Gasto con foto unida al gasto | Hecho | `app/gasto.tsx`, `src/components/gastos/FotoComprobante.tsx`, `src/lib/foto.ts` |
| SPEC | HU-03 La familia ve sus pagos y el saldo del grupo | Hecho (por cuenta, no por enlace web) | `app/index.tsx`, `src/components/familia/EstadoFamilia.tsx`, `src/db/miembros.ts` (`estadoFamilia`) |
| SPEC | HU-04 Informe con ingresos, gastos, saldo y deudores | Hecho | `app/informe.tsx`, `src/components/informe/ResumenRendicion.tsx`, `src/lib/documentos.ts` |
| SPEC | HU-05 Aviso con los pendientes antes del vencimiento | Hecho | `app/recordatorios.tsx`, `app/avisos.tsx`, `src/ui/notificaciones.ts`, `src/components/colectas/sincronizar.ts` |
| SPEC | RP-01 Pagos parciales sin superar el monto | Hecho | `src/lib/cuotas.ts` (`validarPago`), prueba en `cuotas.test.ts` |
| SPEC | RP-02 Gasto sin foto queda sin respaldo | Hecho | `src/lib/rendicion.ts` (`tieneRespaldo`), `app/gasto.tsx`, filtro en `app/gastos.tsx` |
| SPEC | RP-03 No muestra deudas de otras familias | Hecho | `src/components/useAvisos.ts`, `app/recibo/[id].tsx`, `src/lib/cuotas.ts` (`mensajeRecordatorio`) |
| SPEC | RP-04 El saldo cuadra con ingresos menos gastos | Hecho | `src/lib/rendicion.ts` (`calcularRendicion.cuadra`), prueba en `rendicion.test.ts` |
| SPEC | RP-05 Al pagar todos se cancela el aviso | Hecho | `src/lib/cuotas.ts` (`debeTenerAviso`), `src/lib/avisos.ts`, `sincronizar.ts` |
| SPEC | Persistencia al cerrar y abrir | Hecho | expo-sqlite con migraciones (`src/db/index.ts`) |
| SPEC | Validación de campos obligatorios en cada formulario | Hecho | `nuevo.tsx`, `miembro.tsx`, `colecta.tsx`, `pago.tsx`, `gasto.tsx` |
| SPEC | Mensajes estándar (guardado, error, vacío, confirmar borrado) | Hecho | Toasts y diálogos en cada pantalla (`src/components/ui/Dialogos`) |
| SPEC | Módulos: expo-sqlite, expo-print, expo-sharing, notificaciones | Hecho | `package.json`, `src/lib/archivos.ts` |
| SPEC | expo-camera | Hecho con expo-image-picker (cámara y galería) | `src/lib/foto.ts` |
| SPEC | Definición de terminado: tsc y tests | Hecho | `npx tsc --noEmit`, `npm test` |
| SPEC | APK probado en teléfono limpio y en modo avión | Pendiente | — |
| SPEC | Piloto de dos semanas | Pendiente | — |
| DATOS | `cuotas(grupo_id, concepto, monto, vence)` | Hecho | `src/db/schema.ts` v2 |
| DATOS | `pagos(cuota_id, miembro_id, monto)` | Hecho (más fecha, método, nota, registrado_por) | `src/db/schema.ts`, `src/db/cuotas.ts` |
| DATOS | `gastos(foto_uri)` | Hecho (más categoría, colecta, nota) | `src/db/schema.ts`, `src/db/gastos.ts` |
| DATOS | `miembros(token)` | Hecho | `src/db/miembros.ts` (`renovarToken`, `buscarPorToken`) |
| DATOS | `cuotas(aviso_id)` | Hecho | `src/db/cuotas.ts` (`guardarAvisoId`) |
| DATOS | Índices recomendados | Hecho | `src/db/schema.ts` v2 |
| DATOS | Respaldo y privacidad | Hecho | `app/respaldo.tsx`, `src/lib/respaldo.ts` |
| PANTALLAS | Encabezado con volver, botón principal, estados cargando, vacío y error | Hecho | `src/components/ui` (`EncabezadoApp`, `Cargando`, `Aviso`) |
| PANTALLAS | Confirmación antes de borrar o anular | Hecho | `detalle/[id].tsx`, `miembro/[id].tsx`, `colecta/[id].tsx`, `recibo/[id].tsx`, `gasto.tsx` |
| PANTALLAS | Editar, borrar y buscar | Hecho | `grupos.tsx` (buscador), `gastos.tsx` (buscador), formularios con `?id=` |
| PANTALLAS | Pantallas HU-01 a HU-05 | Hecho | ver la fila de cada HU arriba |
| BACKLOG | F1-T1, F1-T3 a F1-T7 | Hecho | migraciones, edición y borrado, pruebas |
| BACKLOG | F1-T2 prueba en modo avión en teléfono | Pendiente (verificado en web) | — |
| BACKLOG | F2-T1 a F2-T4, F2-T6 a F2-T9, F2-T11 a F2-T13, F2-T15 | Hecho | ver SPEC |
| BACKLOG | F2-T14 servidor para el enlace de la familia | Parcial (token generado, sin servidor) | `src/db/miembros.ts` |
| BACKLOG | F2-T5, F2-T10, F2-T16, F3-T5, F3-T10 verificación en teléfono | Pendiente (verificado en web) | — |
| BACKLOG | F3-T1 a F3-T4, F3-T6 a F3-T9 | Hecho | ver SPEC |
| BACKLOG | F4-T1 datos de ejemplo y guía | Hecho | `src/db/demo.ts`, `app/ayuda.tsx`, `docs/CREDENCIALES.md` |
| BACKLOG | F4-T2 respaldo y restauración | Hecho | `app/respaldo.tsx` |
| BACKLOG | F4-T3 APK, F4-T4 a F4-T6 piloto, F4-T8 release | Pendiente | — |
| BACKLOG | F4-T7 íconos, nombre, textos y capturas | Hecho | `assets/images/`, `README.md`, `docs/screenshots/` |
| ROADMAP | Hitos 1, 2 y 3 | Hecho | ver arriba |
| ROADMAP | Hito 4 (piloto y lanzamiento) | Pendiente | — |
| ROADMAP | Riesgo: pérdida de datos | Mitigado | respaldo y restauración |
| ROADMAP | Riesgo: enlace expone datos | Mitigado | token largo por familia, sin datos de terceros (RP-03) |
| PLANNING | Definición de terminado (tsc, test, modo avión, estados, persistencia, reglas) | Hecho | — |
| PLAN | Fases 1 a 3 | Hecho | — |
| PLAN | Fase 0 entrevistas y Fase 4 piloto | Pendiente (no es código) | — |
| PRUEBAS | Casos correctos y borde de HU-01 a HU-05 | Hecho | `src/lib/__tests__/cuotas.test.ts`, `rendicion.test.ts` |
| PROPUESTA | Colectas con monto por persona, pagos, morosos con WhatsApp, gastos con comprobante, rendición en PDF | Hecho | pantallas citadas |
| ESTADO | Lista «Siguiente» | Hecho | `docs/ESTADO.md` actualizado |
| Estilo CrucePass | Paleta propia rosa y ciruela, Nunito, encabezado curvo con imagen, tarjetas, barra inferior con botón central, modo claro y oscuro, tamaño de letra | Hecho | `src/ui/`, `src/components/ui/`, `global.css` |
| Estilo CrucePass | Login con acceso rápido de prueba y redes con íconos reales | Hecho | `app/login.tsx`, `src/components/Redes.tsx` |
| Estilo CrucePass | Responsive teléfono y tablet | Hecho | `src/ui/diseno.ts` (columnas y ancho útil) |
| Estilo CrucePass | Imágenes generadas con Codex (42) | Hecho | `assets/images/`, `docs/IMAGENES-CODEX.md` |

## Revisión final BRIEF7

Recorrido en la web (puerto 8094) con Lucía (tesorera), Rosa (familia) y Ana (espacio vacío), en celular 412×915, claro y
oscuro, contra las capturas de CrucePass. La tablet no se recorrió esta vez: la máquina estaba muy cargada y Metro tardó
más de cuatro minutos por pantalla; queda pendiente. Sin errores de consola ni desbordes.

- **Visto bien:** login con cabecera ilustrada, tarjeta, acceso rápido y redes reales; Inicio con saldo, accesos y colectas;
  grupos, colecta, ficha de familia, registrar pago, gastos, morosos, rendición, estadísticas, historial, avisos, usuarios,
  respaldo, cuenta, preferencias y recibo, todo legible en oscuro y con la marca rosa y ciruela; la familia solo ve su
  estado; estados vacíos ilustrados con Ana.
- **Acciones reales probadas:** alta de grupo (aparece en la lista) y respaldo descargado (`cuotacurso-respaldo-AAAA-MM-DD.json`).
- **Corregido (bajo):** después de medianoche el saludo decía «Buenos días»; ahora antes de las 5 dice «Buenas noches»
  (con su prueba).
- **Resultado:** `tsc --noEmit` sin errores y `npm test` 31 de 31.
