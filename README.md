<div align="center">
  <img src="assets/images/marca/icon.png" width="96" alt="Ícono de CuotaCurso" />
  <h1>CuotaCurso</h1>
  <p><b>Cuotas claras, rendición transparente: cada gasto con foto y cada familia ve su estado.</b></p>
  <img src="https://img.shields.io/badge/estado-versión%20completa%20sin%20piloto-blue?style=for-the-badge" alt="Estado" />
  <img src="https://img.shields.io/badge/Expo-SDK%2058-000020?style=for-the-badge&logo=expo" alt="Expo SDK 58" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite" />
  <img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia MIT" />
</div>

**CuotaCurso** es una app móvil (Android, iOS y web) para la tesorería de cursos, comités, promociones y juntas vecinales. Funciona sin conexión: los datos quedan en el teléfono.

## Vista rápida

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/screenshots/login.png" width="100%" alt="Inicio de sesión" /><br /><sub>Inicio de sesión</sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/inicio.png" width="100%" alt="Inicio del tesorero" /><br /><sub>Inicio</sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/colecta.png" width="100%" alt="Colecta con avance por familia" /><br /><sub>Colecta</sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/morosos.png" width="100%" alt="Morosos con recordatorio por WhatsApp" /><br /><sub>Morosos</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/pago.png" width="100%" alt="Registrar pago" /><br /><sub>Registrar pago</sub></td>
    <td align="center"><img src="docs/screenshots/gasto.png" width="100%" alt="Gasto con foto del comprobante" /><br /><sub>Gasto con foto</sub></td>
    <td align="center"><img src="docs/screenshots/informe.png" width="100%" alt="Rendición de cuentas" /><br /><sub>Rendición</sub></td>
    <td align="center"><img src="docs/screenshots/inicio-oscuro.png" width="100%" alt="Inicio en modo oscuro" /><br /><sub>Modo oscuro</sub></td>
  </tr>
</table>

<img src="docs/screenshots/tablet-inicio.png" width="420" alt="Inicio en tablet" />

Capturas de la versión web a tamaño de teléfono (412×915) y tablet (820×1180), con datos de ejemplo.

## Características

| Función | Qué hace |
|---|---|
| Grupos | Cursos, comités, promociones y juntas con buscador, favoritos, cuota sugerida y días de aviso |
| Familias | Responsable, alumno y celular; desactivar, borrar y ficha con su estado |
| Colectas (HU-01) | Monto por persona y fecha límite; avance, quién pagó y quién debe |
| Pagos (RP-01) | Pagos completos o en partes, nunca por encima de lo que falta; recibo en PDF y por WhatsApp |
| Morosos | Deuda agrupada por familia con recordatorio individual por WhatsApp (solo su propia deuda) |
| Gastos (HU-02, RP-02) | Foto del comprobante con cámara o galería y visor; sin foto queda «sin respaldo» |
| Estado por familia (HU-03, RP-03) | Cuenta de familia que ve solo sus cuotas, sus pagos y el saldo del grupo |
| Rendición (HU-04, RP-04) | Período, saldo inicial, ingresos, gastos, saldo final, por categoría y deudores; PDF y CSV |
| Recordatorios (HU-05, RP-05) | Avisos en la app y notificación local antes del vencimiento; se cancela cuando pagan todos |
| Cuenta | Roles (tesorero, colaborador, familia), usuarios, preferencias (tema y tamaño de letra), respaldo y restauración, ayuda, reclamos, estadísticas e historial |

## Inicio rápido

```bash
npm install
npm run web        # http://localhost:8094
npx expo start     # Expo Go o emulador
```

Cuentas de prueba (solo en desarrollo): ver [docs/CREDENCIALES.md](docs/CREDENCIALES.md).

## Pruebas

```bash
npx tsc --noEmit
npx expo lint
npm test
```

## Arquitectura

- Expo SDK 58, expo-router con rutas protegidas por rol, NativeWind (Tailwind) y fuente Nunito.
- expo-sqlite: una base de cuentas y una base de datos por espacio del tesorero, con migraciones idempotentes.
- Lógica de negocio pura en `src/lib/` (con pruebas), consultas en `src/db/` y componentes en `src/components/`.
- Imágenes de marca e ilustraciones en `assets/images/` ([prompts](docs/IMAGENES-CODEX.md)).

## Seguridad

- Los datos se guardan solo en el dispositivo; las contraseñas, con hash y sal, y el inicio de sesión tiene límite de intentos.
- Una cuenta de familia nunca ve las deudas de otras familias (RP-03).
- El respaldo se exporta como archivo y se restaura desde la app.

## Lo que todavía no existe

- Enlace web público por familia (necesita servidor): hoy la familia entra con su propia cuenta en el teléfono.
- APK, prueba en un teléfono real y piloto con clientes.

Documentos: [Propuesta](docs/PROPUESTA.md) · [SPEC](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado](docs/ESTADO.md) · [Auditoría](docs/AUDITORIA.md)

## Licencia

Licencia MIT. Ver [LICENSE](LICENSE).
